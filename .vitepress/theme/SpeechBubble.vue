<script setup lang="ts">
defineProps<{ phrase: string }>();
</script>
<template>
  <span class="speech" role="status">{{ phrase }}</span>
</template>
