<template>
  <v-dialog v-model="qrDialog.show" max-width="440">
    <v-card class="p115-dialog-card">
      <div class="p115-dialog-head">
        <div class="p115-dialog-head__left">
          <span class="p115-icon-badge p115-icon-badge--sm">
            <v-icon icon="mdi-qrcode-scan" size="16" />
          </span>
          <span class="p115-dialog-head__title">115 网盘扫码登录</span>
        </div>
        <v-btn icon size="x-small" variant="text" aria-label="关闭" @click="$emit('close')">
          <v-icon size="18">mdi-close</v-icon>
        </v-btn>
      </div>

      <div class="p115-dialog-body text-center">
        <div v-if="qrDialog.error" class="p115-callout p115-callout--error mb-3 text-left">
          <span class="p115-icon-badge p115-icon-badge--sm p115-icon-badge--error">
            <v-icon icon="mdi-alert-circle-outline" size="15" />
          </span>
          <div class="p115-min-w-0 flex-grow-1">
            <div class="p115-callout__desc mt-0 text-break">{{ qrDialog.error }}</div>
          </div>
          <v-btn icon size="x-small" variant="text" aria-label="清除错误提示" @click="qrDialog.error = null">
            <v-icon size="15">mdi-close</v-icon>
          </v-btn>
        </div>

        <div v-if="qrDialog.loading" class="p115-qr-state">
          <v-progress-circular indeterminate color="primary" size="36" width="3" class="mb-3" />
          <div class="text-body-2 text-medium-emphasis">正在获取二维码...</div>
        </div>

        <div v-else-if="qrDialog.qrcode" class="d-flex flex-column align-center">
          <div class="text-caption text-medium-emphasis mb-2">请选择扫码客户端</div>
          <div class="p115-qr-types mb-4" role="radiogroup" aria-label="扫码客户端类型">
            <button
              v-for="type in clientTypes"
              :key="type.value"
              type="button"
              role="radio"
              class="p115-subnav__btn p115-qr-type-btn"
              :class="{ 'is-active': qrDialog.clientType === type.value }"
              :aria-checked="qrDialog.clientType === type.value"
              @click="qrDialog.clientType = type.value"
            >
              {{ type.label }}
            </button>
          </div>

          <div class="p115-qr-frame mb-3">
            <img :src="qrDialog.qrcode" alt="115 扫码登录二维码" width="216" height="216" />
          </div>

          <div class="text-body-2 text-medium-emphasis mb-1">{{ qrDialog.tips }}</div>
          <div class="text-subtitle-2 font-weight-medium text-primary">{{ qrDialog.status }}</div>
        </div>

        <div v-else class="p115-qr-state">
          <v-icon icon="mdi-qrcode-off" size="52" class="mb-3 text-medium-emphasis" />
          <div class="text-subtitle-2 font-weight-medium mb-1">二维码获取失败</div>
          <div class="text-caption text-medium-emphasis">请点击下方按钮重试；若多次失败，请检查网络连接</div>
        </div>
      </div>

      <div class="p115-dialog-foot">
        <v-btn variant="text" size="small" @click="$emit('close')">
          关闭
        </v-btn>
        <v-btn
          color="primary"
          variant="flat"
          size="small"
          prepend-icon="mdi-refresh"
          :loading="qrDialog.loading"
          :disabled="qrDialog.loading"
          @click="$emit('refresh')"
        >
          刷新二维码
        </v-btn>
      </div>
    </v-card>
  </v-dialog>
</template>

<script setup>
import '../../styles/neo-theme.css';

defineProps({
  qrDialog: { type: Object, required: true },
  clientTypes: { type: Array, required: true },
});

defineEmits(['refresh', 'close']);
</script>

<style scoped>
.p115-qr-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 240px;
  padding: 20px 12px;
}

.p115-qr-types {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
}

.p115-qr-type-btn {
  height: 28px;
  padding: 0 10px;
  font-size: 0.78rem;
}

.p115-qr-frame {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 12px;
  border-radius: 12px;
  background: #ffffff;
  border: 1px solid var(--mp-border-card, rgba(var(--v-theme-on-surface), 0.12));
}

.p115-qr-frame img {
  display: block;
  width: 216px;
  height: 216px;
  border-radius: 4px;
}
</style>
