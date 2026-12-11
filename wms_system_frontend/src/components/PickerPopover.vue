<script setup>
import { nextTick, onBeforeUnmount, ref, useId, watch } from 'vue';
const props = defineProps({ open: Boolean, minWidth: { type: Number, default: 180 } });
const emit = defineEmits(['close']);
const anchor = ref(null);
const panel = ref(null);
const style = ref({});
const id = useId();
let observer;

function position() {
  if (!anchor.value || !panel.value) return;
  const rect = anchor.value.getBoundingClientRect();
  const width = Math.min(Math.max(rect.width, props.minWidth), innerWidth - 16);
  const below = innerHeight - rect.bottom - 14;
  const above = rect.top - 14;
  const flip = below < Math.min(panel.value.scrollHeight, 320) && above > below;
  style.value = {
    width: width + 'px',
    left: Math.max(8, Math.min(rect.left, innerWidth - width - 8)) + 'px',
    maxHeight: Math.max(0, Math.min(360, flip ? above : below)) + 'px',
    ...(flip ? { bottom: innerHeight - rect.top + 6 + 'px' } : { top: rect.bottom + 6 + 'px' }),
  };
}
function outside(event) {
  if (!anchor.value?.contains(event.target) && !panel.value?.contains(event.target)) emit('close');
}
function focusTrigger() { anchor.value?.querySelector('button')?.focus(); }
function teardown() {
  document.removeEventListener('pointerdown', outside, true);
  window.removeEventListener('scroll', position, true);
  window.removeEventListener('resize', position);
  observer?.disconnect();
}
watch(() => props.open, async open => {
  teardown();
  if (!open) return;
  await nextTick();
  if (!props.open || !panel.value) return;
  position();
  document.addEventListener('pointerdown', outside, true);
  window.addEventListener('scroll', position, true);
  window.addEventListener('resize', position);
  observer = new ResizeObserver(position);
  observer.observe(anchor.value);
  observer.observe(panel.value);
});
onBeforeUnmount(teardown);
defineExpose({ focusTrigger });
</script>

<template>
  <div ref="anchor" class="sf-picker-anchor"><slot name="trigger" :id="id" /></div>
  <Teleport to="body">
    <Transition name="sf-pop">
      <div v-if="open" ref="panel" class="sf-picker-panel" :style="style" @click.stop>
        <slot :id="id" />
      </div>
    </Transition>
  </Teleport>
</template>
