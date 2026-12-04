<template>
  <v-dialog v-model="lifeEventCheckDialog.show" max-width="960" scrollable persistent>
    <v-card class="p115-dialog-card">
      <div class="p115-dialog-head">
        <div class="p115-dialog-head__left">
          <span class="p115-icon-badge p115-icon-badge--sm">
            <v-icon icon="mdi-bug-check-outline" size="16" />
          </span>
          <span class="p115-dialog-head__title">115 生活事件故障检查</span>
        </div>
        <v-btn
          icon
          size="x-small"
          variant="text"
          :disabled="lifeEventCheckDialog.loading"
          aria-label="关闭"
          @click="$emit('close')"
        >
          <v-icon size="18">mdi-close</v-icon>
        </v-btn>
      </div>

      <v-card-text class="p115-dialog-body">
        <div class="mb-4">
          <div class="text-caption text-medium-emphasis mb-1">拉取指定时间内的全部数据（可选）</div>
          <div class="p115-life-time-row">
            <input
              v-model="lifeEventCheckDialog.startTime"
              type="datetime-local"
              class="p115-life-datetime-input p115-tabular"
              aria-label="开始时间"
            />
            <v-btn
              v-if="lifeEventCheckDialog.startTime"
              icon
              size="x-small"
              variant="text"
              aria-label="清除时间"
              @click="lifeEventCheckDialog.startTime = ''"
            >
              <v-icon icon="mdi-close" size="16" />
            </v-btn>
          </div>
          <div class="text-caption text-medium-emphasis mt-1">
            填写后点击检查，将额外拉取从该时间起的全部生活事件并显示数量
          </div>
        </div>

        <div v-if="lifeEventCheckDialog.error" class="p115-callout p115-callout--error mb-3">
          <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--error">
            <v-icon icon="mdi-alert-circle-outline" size="15" />
          </span>
          <div class="p115-min-w-0 flex-grow-1">
            <div class="p115-callout__desc mt-0 text-break">{{ lifeEventCheckDialog.error }}</div>
          </div>
          <v-btn icon size="x-small" variant="text" aria-label="关闭错误提示" @click="lifeEventCheckDialog.error = null">
            <v-icon size="15">mdi-close</v-icon>
          </v-btn>
        </div>

        <div v-if="lifeEventCheckDialog.loading" class="d-flex flex-column align-center py-8">
          <v-progress-circular indeterminate color="primary" size="36" width="3" class="mb-3" />
          <div class="text-body-2 text-medium-emphasis">正在检查...</div>
        </div>

        <div v-else-if="lifeEventCheckDialog.result">
          <div
            class="p115-callout mb-4"
            :class="{ 'p115-callout--warning': !lifeEventCheckDialog.result.data?.success }"
          >
            <span
              class="p115-icon-badge p115-icon-badge--sm"
              :class="lifeEventCheckDialog.result.data?.success ? 'p115-icon-badge--success' : 'p115-icon-badge--warning'"
            >
              <v-icon
                :icon="lifeEventCheckDialog.result.data?.success ? 'mdi-check-circle-outline' : 'mdi-alert-circle-outline'"
                size="16"
              />
            </span>
            <div class="p115-min-w-0">
              <div class="p115-callout__title">{{ lifeEventCheckDialog.result.msg }}</div>
              <div v-if="lifeEventCheckDialog.result.data?.error_messages?.length" class="mt-2">
                <div class="text-caption font-weight-medium mb-1">发现的问题：</div>
                <div
                  v-for="(msg, idx) in lifeEventCheckDialog.result.data.error_messages"
                  :key="idx"
                  class="text-caption text-medium-emphasis d-flex align-start mb-1"
                >
                  <v-icon icon="mdi-alert-outline" size="14" class="mr-1 mt-1 flex-shrink-0" color="warning" />
                  <span class="text-break">{{ msg }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="mb-4">
            <div class="d-flex align-center mb-2 gap-2">
              <v-icon icon="mdi-information-outline" size="16" color="primary" />
              <strong class="text-body-2">检查结果摘要</strong>
              <v-spacer />
              <v-btn size="x-small" variant="tonal" prepend-icon="mdi-content-copy" @click="$emit('copy-debug')">
                复制调试信息
              </v-btn>
            </div>
            <div class="p115-surface-soft pa-3">
              <v-row dense>
                <v-col cols="12" md="6">
                  <div class="d-flex align-center py-1">
                    <v-icon
                      :icon="lifeEventCheckDialog.result.data?.summary?.plugin_enabled ? 'mdi-check-circle' : 'mdi-close-circle'"
                      :color="lifeEventCheckDialog.result.data?.summary?.plugin_enabled ? 'success' : 'error'"
                      size="small"
                      class="mr-2"
                    />
                    <span class="text-caption">
                      插件启用：
                      <strong>{{ lifeEventCheckDialog.result.data?.summary?.plugin_enabled ? '是' : '否' }}</strong>
                    </span>
                  </div>
                </v-col>
                <v-col cols="12" md="6">
                  <div class="d-flex align-center py-1">
                    <v-icon
                      :icon="lifeEventCheckDialog.result.data?.summary?.client_initialized ? 'mdi-check-circle' : 'mdi-close-circle'"
                      :color="lifeEventCheckDialog.result.data?.summary?.client_initialized ? 'success' : 'error'"
                      size="small"
                      class="mr-2"
                    />
                    <span class="text-caption">
                      客户端初始化：
                      <strong>{{ lifeEventCheckDialog.result.data?.summary?.client_initialized ? '是' : '否' }}</strong>
                    </span>
                  </div>
                </v-col>
                <v-col cols="12" md="6">
                  <div class="d-flex align-center py-1">
                    <v-icon
                      :icon="lifeEventCheckDialog.result.data?.summary?.monitorlife_initialized ? 'mdi-check-circle' : 'mdi-close-circle'"
                      :color="lifeEventCheckDialog.result.data?.summary?.monitorlife_initialized ? 'success' : 'error'"
                      size="small"
                      class="mr-2"
                    />
                    <span class="text-caption">
                      MonitorLife 初始化：
                      <strong>{{ lifeEventCheckDialog.result.data?.summary?.monitorlife_initialized ? '是' : '否' }}</strong>
                    </span>
                  </div>
                </v-col>
                <v-col cols="12" md="6">
                  <div class="d-flex align-center py-1">
                    <v-icon
                      :icon="lifeEventCheckDialog.result.data?.summary?.thread_running ? 'mdi-check-circle' : 'mdi-close-circle'"
                      :color="lifeEventCheckDialog.result.data?.summary?.thread_running ? 'success' : 'error'"
                      size="small"
                      class="mr-2"
                    />
                    <span class="text-caption">
                      线程运行：
                      <strong>{{ lifeEventCheckDialog.result.data?.summary?.thread_running ? '是' : '否' }}</strong>
                    </span>
                  </div>
                </v-col>
                <v-col cols="12">
                  <div class="d-flex align-center py-1">
                    <v-icon
                      :icon="lifeEventCheckDialog.result.data?.summary?.config_valid ? 'mdi-check-circle' : 'mdi-close-circle'"
                      :color="lifeEventCheckDialog.result.data?.summary?.config_valid ? 'success' : 'error'"
                      size="small"
                      class="mr-2"
                    />
                    <span class="text-caption">
                      配置有效：
                      <strong>{{ lifeEventCheckDialog.result.data?.summary?.config_valid ? '是' : '否' }}</strong>
                    </span>
                  </div>
                </v-col>
              </v-row>
            </div>
          </div>

          <div>
            <div class="d-flex align-center mb-2 gap-2">
              <v-icon icon="mdi-code-tags" size="16" color="primary" />
              <strong class="text-body-2">详细调试信息</strong>
            </div>
            <v-textarea
              :model-value="lifeEventCheckDialog.result.data?.debug_info || ''"
              readonly
              variant="outlined"
              rows="14"
              auto-grow
              class="text-caption p115-mono p115-debug-textarea"
              hint="此信息可用于开发者诊断问题，请复制给开发者"
              persistent-hint
            />
          </div>
        </div>
      </v-card-text>

      <div class="p115-dialog-foot">
        <v-btn variant="text" size="small" :disabled="lifeEventCheckDialog.loading" @click="$emit('close')">
          关闭
        </v-btn>
        <v-btn
          color="primary"
          variant="flat"
          size="small"
          prepend-icon="mdi-refresh"
          :loading="lifeEventCheckDialog.loading"
          :disabled="lifeEventCheckDialog.loading"
          @click="$emit('check')"
        >
          重新检查
        </v-btn>
      </div>
    </v-card>
  </v-dialog>
</template>

<script setup>
import '../../styles/neo-theme.css';

defineProps({
  lifeEventCheckDialog: { type: Object, required: true },
});

defineEmits(['check', 'close', 'copy-debug']);
</script>

<style scoped>
.p115-life-time-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.p115-life-datetime-input {
  border: 1px solid var(--mp-border-card, rgba(var(--v-theme-on-surface), 0.18));
  border-radius: var(--app-control-radius, 8px);
  padding: 6px 10px;
  font-size: 0.875rem;
  color: rgb(var(--v-theme-on-surface));
  background: var(--mp-item-bg, rgba(var(--v-theme-on-surface), 0.025));
  outline: none;
  cursor: pointer;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.p115-life-datetime-input:focus {
  border-color: rgb(var(--v-theme-primary));
  box-shadow: 0 0 0 2px rgba(var(--v-theme-primary), 0.22);
}

.p115-debug-textarea {
  font-size: 0.75rem;
  line-height: 1.6;
  white-space: pre-wrap;
}
</style>
