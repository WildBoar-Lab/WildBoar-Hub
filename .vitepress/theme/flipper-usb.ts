import { withBase } from "vitepress";

export interface FlipperPort {
  readable: ReadableStream<Uint8Array<ArrayBuffer>> | null;
  writable: WritableStream<Uint8Array<ArrayBuffer>> | null;
  open(options: { baudRate: number }): Promise<void>;
  close(): Promise<void>;
}

export interface ReleaseAsset {
  name: string;
  sha: string | null;
  size: number;
  api: string | null;
  target: string | null;
  firmware: string | null;
  local?: { path: string; md5: string };
}

export type InstallState =
  "fetching" | "connecting" | "checking" | "writing" | "verifying" | "done";

const encoder = new TextEncoder();
const prompt = ">: ";
const folder = "/ext/apps/Tools";

async function timed<T>(work: Promise<T>, milliseconds = 15_000): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      work,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("timeout")), milliseconds);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

class FlipperCli {
  private buffer = "";
  private decoder = new TextDecoder();
  private reader;
  private writer;

  constructor(port: FlipperPort) {
    if (!port.readable || !port.writable) throw new Error("connection");
    this.reader = port.readable.getReader();
    this.writer = port.writable.getWriter();
  }

  async send(data: string | Uint8Array<ArrayBuffer>) {
    await timed(
      this.writer.write(typeof data === "string" ? encoder.encode(data) : data),
    );
  }

  async until(marker: string) {
    return timed(this.readUntil(marker));
  }

  private async readUntil(marker: string) {
    for (;;) {
      const position = this.buffer.indexOf(marker);
      if (position !== -1) {
        const result = this.buffer.slice(0, position);
        this.buffer = this.buffer.slice(position + marker.length);
        return result;
      }
      const data = await this.reader.read();
      if (data.done) throw new Error("connection");
      this.buffer += this.decoder.decode(data.value, { stream: true });
      if (this.buffer.length > 65536) throw new Error("connection");
    }
  }

  async command(command: string) {
    await this.send(command + "\r");
    return this.until(prompt);
  }

  async close() {
    try {
      await timed(
        Promise.allSettled([this.reader.cancel(), this.writer.abort()]),
        1500,
      );
    } catch {
      // Release the stream locks even if the USB cable was unplugged.
    } finally {
      this.reader.releaseLock();
      this.writer.releaseLock();
    }
  }
}

export function readFirmware(info: string) {
  const fields = new Map<string, string>();
  for (const line of info.split(/\r?\n/)) {
    const match = /^\s*(firmware_[a-z_]+)\s*:\s*(.*?)\s*$/.exec(line);
    if (match) fields.set(match[1], match[2]);
  }
  const version = fields.get("firmware_version");
  const origin = fields.get("firmware_origin_fork");
  const major = fields.get("firmware_api_major");
  const minor = fields.get("firmware_api_minor");
  const api = major && minor ? major + "." + minor : undefined;
  const normalized = origin?.toLowerCase();
  const family =
    normalized === "official"
      ? "official"
      : normalized === "momentum"
        ? "momentum"
        : origin
          ? undefined
          : version?.startsWith("mntm-")
            ? "momentum"
            : version && /^\d+\.\d+\.\d+$/.test(version)
              ? "official"
              : undefined;
  return {
    origin,
    version,
    api,
    family,
    target: fields.get("firmware_target"),
  };
}

export type DeviceFirmware = ReturnType<typeof readFirmware>;

export function selectFirmwareAsset(
  firmware: DeviceFirmware,
  assets: ReleaseAsset[],
) {
  if (
    firmware.target !== "7" ||
    !firmware.family ||
    !firmware.api ||
    !firmware.version
  )
    return;
  return assets.find((asset) => {
    const version =
      asset.firmware === "momentum" ? "mntm-" + asset.target : asset.target;
    return (
      asset.firmware === firmware.family &&
      asset.api === firmware.api &&
      version === firmware.version &&
      !!asset.sha
    );
  });
}

function storageOkay(response: string) {
  if (/storage error|usage:|unknown command|not found/i.test(response))
    throw new Error("storage");
}

function md5(response: string) {
  return response
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => /^[a-f0-9]{32}$/i.test(line))
    ?.toLowerCase();
}

async function verify(cli: FlipperCli, path: string, expected: string) {
  if (md5(await cli.command(`storage md5 "${path}"`)) !== expected)
    throw new Error("verify");
}

async function loadAsset(asset: ReleaseAsset) {
  if (!/^[\w.-]+\.fap$/.test(asset.name) || !asset.sha) throw new Error("file");
  let record = asset.local;
  if (!record) {
    const response = await fetch(withBase("/usb/manifest.json"), {
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) throw new Error("file");
    const cached = (await response.json())[asset.name];
    if (cached?.sha !== asset.sha) throw new Error("file");
    record = { path: "/usb/" + encodeURIComponent(asset.name), md5: cached.md5 };
  }
  if (!/^[a-f0-9]{32}$/.test(record.md5)) throw new Error("file");
  const response = await fetch(withBase(record.path), {
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error("file");
  const bytes = new Uint8Array(await response.arrayBuffer());
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  const hash = Array.from(digest, (n) => n.toString(16).padStart(2, "0")).join(
    "",
  );
  if (hash !== asset.sha || bytes.length !== asset.size)
    throw new Error("file");

  return { bytes, md5: record.md5 };
}

export async function installViaUsb(
  port: FlipperPort,
  assets: ReleaseAsset[],
  progress: (state: InstallState, percent?: number) => void,
  confirm: (firmware: DeviceFirmware, asset?: ReleaseAsset) => Promise<boolean>,
  app: "lab" | "link" = "lab",
) {
  const targetPath = folder + "/wildboar_" + app + ".fap";
  progress("connecting");
  await port.open({ baudRate: 115200 });
  let cli: FlipperCli | undefined;
  let backup = "";
  try {
    cli = new FlipperCli(port);
    await cli.send("\r");
    await cli.until(prompt);
    progress("checking");
    let firmware = readFirmware(await cli.command("device_info"));
    if (!firmware.version) firmware = readFirmware(await cli.until(prompt));
    const asset = selectFirmwareAsset(firmware, assets);
    const approved = await confirm(firmware, asset);
    if (!asset) throw new Error("firmware");
    if (!approved) return;
    progress("fetching");
    const { bytes, md5: assetMd5 } = await loadAsset(asset);
    for (const path of ["/ext/apps", folder]) {
      const result = await cli.command(`storage mkdir "${path}"`);
      if (!/already exist/i.test(result)) storageOkay(result);
      if (!/\bDirectory\b/.test(await cli.command(`storage stat "${path}"`)))
        throw new Error("storage");
    }
    const nonce = crypto.randomUUID().slice(0, 8);
    const pending = `${folder}/wildboar-${nonce}.part`;
    for (let offset = 0; offset < bytes.length; offset += 2048) {
      const chunk = bytes.subarray(offset, offset + 2048);
      await cli.send(`storage write_chunk "${pending}" ${chunk.length}\r`);
      const echo = await cli.until("\r\n");
      storageOkay(echo);
      if ((await cli.until("\r\n")).trim() !== "Ready")
        throw new Error("storage");
      await cli.send(chunk);
      storageOkay(await cli.until(prompt));
      progress(
        "writing",
        Math.floor(((offset + chunk.length) / bytes.length) * 100),
      );
    }
    progress("verifying");
    await verify(cli, pending, assetMd5);
    const existing = await cli.command(`storage stat "${targetPath}"`);
    if (/File, size:/i.test(existing)) {
      const previous = md5(await cli.command(`storage md5 "${targetPath}"`));
      if (!previous) throw new Error("verify");
      const path = `${folder}/wildboar_${app}-${nonce}.${app === "link" ? "old" : "bak"}`;
      storageOkay(await cli.command(`storage copy "${targetPath}" "${path}"`));
      await verify(cli, path, previous);
      backup = path;
      // Momentum rejects a rename if the destination exists. The verified backup
      // must be in place before removing the installed FAP.
      storageOkay(await cli.command(`storage remove "${targetPath}"`));
    } else if (!/not exist|not found/i.test(existing)) {
      throw new Error("storage");
    }
    storageOkay(
      await cli.command(`storage rename "${pending}" "${targetPath}"`),
    );
    await verify(cli, targetPath, assetMd5);
    if (backup && app === "lab") await cli.command(`storage remove "${backup}"`).catch(() => {});
    progress("done");
  } catch (error) {
    if (backup) throw new Error("backup:" + backup, { cause: error });
    throw error;
  } finally {
    await cli?.close();
    await timed(port.close(), 2000).catch(() => {});
  }
}
