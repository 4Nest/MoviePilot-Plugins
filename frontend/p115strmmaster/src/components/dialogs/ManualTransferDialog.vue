<template>
  <v-dialog v-model="manualTransferDialog.show" max-width="480" persistent>
    <v-card class="p115-dialog-card">
      <div class="p115-dialog-head">
        <div class="p115-dialog-head__left">
          <span class="p115-icon-badge p115-icon-badge--sm">
            <v-icon icon="mdi-play-circle-outline" size="16" />
          </span>
          <span class="p115-dialog-head__title">手动整理确认</span>
        </div>
        <v-btn
          icon
          size="x-small"
          variant="text"
          :disabled="manualTransferDialog.loading"
          aria-label="关闭"
          @click="$emit('close')"
        >
          <v-icon size="18">mdi-close</v-icon>
        </v-btn>
      </div>

      <div class="p115-dialog-body">
        <div v-if="!manualTransferDialog.loading && !manualTransferDialog.result">
          <div class="text-body-2 mb-3">确定要手动整理以下网盘目录吗？</div>
          <div class="p115-surface-soft pa-3">
            <div class="text-caption text-medium-emphasis mb-1">目标路径</div>
            <div class="text-body-2 p115-mono">{{ manualTransferDialog.path }}</div>
          </div>
        </div>

        <div v-else-if="manualTransferDialog.loading" class="d-flex flex-column align-center py-6">
          <v-progress-circular indeterminate color="primary" size="36" width="3" class="mb-3" />
          <div class="text-body-2 text-medium-emphasis">正在启动整理任务...</div>
        </div>

        <div v-else-if="manualTransferDialog.result">
          <div
            class="p115-callout"
            :class="{ 'p115-callout--error': manualTransferDialog.result.type === 'error' }"
          >
            <span
              class="p115-icon-badge p115-icon-badge--sm"
              :class="manualTransferDialog.result.type === 'success' ? 'p115-icon-badge--success' : 'p115-icon-badge--error'"
            >
              <v-icon
                :icon="manualTransferDialog.result.type === 'success' ? 'mdi-check-circle-outline' : 'mdi-alert-circle-outline'"
                size="16"
              />
            </span>
            <div class="p115-min-w-0">
              <div class="p115-callout__title">{{ manualTransferDialog.result.title }}</div>
              <div class="p115-callout__desc text-break">{{ manualTransferDialog.result.message }}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="p115-dialog-foot">
        <template v-if="!manualTransferDialog.loading && !manualTransferDialog.result">
          <v-btn variant="text" size="small" @click="$emit('close')">
            取消
          </v-btn>
          <v-btn color="primary" variant="flat" size="small" @click="$emit('confirm')">
            确认执行
          </v-btn>
        </template>
        <template v-else>
          <v-btn
            color="primary"
            variant="flat"
            size="small"
            :disabled="manualTransferDialog.loading"
            @click="$emit('close')"
          >
            关闭
          </v-btn>
        </template>
      </div>
    </v-card>
  </v-dialog>
</template>

<script setup>
import '../../styles/neo-theme.css';

defineProps({
  manualTransferDialog: { type: Object, required: true },
});

defineEmits(['confirm', 'close']);
</script>
