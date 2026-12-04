<template>
  <v-dialog
    :model-value="modelValue"
    max-width="480"
    persistent
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <v-card class="p115-dialog-card">
      <div class="p115-dialog-head">
        <div class="p115-dialog-head__left">
          <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--warning">
            <v-icon icon="mdi-alert-circle-outline" size="16" />
          </span>
          <span class="p115-dialog-head__title">确认执行全量同步</span>
        </div>
        <v-btn
          icon
          size="x-small"
          variant="text"
          :disabled="loading"
          aria-label="关闭"
          @click="$emit('update:modelValue', false)"
        >
          <v-icon size="18">mdi-close</v-icon>
        </v-btn>
      </div>

      <div class="p115-dialog-body">
        <div class="text-body-2">您确定要立即执行全量同步吗？</div>
        <div v-if="hasMediaServerRefresh" class="p115-callout p115-callout--warning mt-3">
          <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--warning">
            <v-icon icon="mdi-alert-outline" size="15" />
          </span>
          <div class="p115-min-w-0">
            <div class="p115-callout__title">重要警告</div>
            <div class="p115-callout__desc">
              全量同步完成后将自动刷新整个媒体库，此操作会扫描所有媒体文件，可能导致媒体服务器负载增加。请确保您已了解此风险并自行承担相应责任。
            </div>
          </div>
        </div>
      </div>

      <div class="p115-dialog-foot">
        <v-btn variant="text" size="small" :disabled="loading" @click="$emit('update:modelValue', false)">
          取消
        </v-btn>
        <v-btn color="warning" variant="flat" size="small" :loading="loading" @click="$emit('confirm')">
          确认执行
        </v-btn>
      </div>
    </v-card>
  </v-dialog>
</template>

<script setup>
import '../../styles/neo-theme.css';

defineProps({
  modelValue: { type: Boolean, required: true },
  loading: { type: Boolean, default: false },
  hasMediaServerRefresh: { type: Boolean, default: false },
});

defineEmits(['update:modelValue', 'confirm']);
</script>
