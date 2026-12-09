<script setup lang="ts">
import EmptyState from '@/components/common/EmptyState.vue'
import { MSG } from '@/constants/messages'
</script>

<template>
  <div class="wm-notfound wm-container">
    <EmptyState
      icon="compass"
      :title="MSG.notFoundTitle"
      :description="MSG.notFoundDesc"
      :action-label="MSG.backHome"
      to="/"
    />
  </div>
</template>

<style scoped lang="scss">
.wm-notfound {
  padding-block: var(--wm-sp-8);
}
</style>