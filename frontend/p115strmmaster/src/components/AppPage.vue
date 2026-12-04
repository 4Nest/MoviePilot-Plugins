<template>
  <AppPageStart v-bind="$attrs" />
</template>

<script setup>
import AppPageStart from './AppPageStart.vue';

defineOptions({ inheritAttrs: false });
</script>
