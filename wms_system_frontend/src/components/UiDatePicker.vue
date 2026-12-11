<script setup>
import { computed, nextTick, ref } from 'vue';
import { CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-vue-next';
import PickerPopover from './PickerPopover.vue';

const props = defineProps({ modelValue: String, id: String, label: String, monthOnly: Boolean, disabled: Boolean, invalid: Boolean });
const emit = defineEmits(['update:modelValue']);
const open = ref(false);
const cursor = ref(new Date());
const monthView = ref(false);
const active = ref(0);
const grid = ref(null);
const popover = ref(null);
const year = computed(() => cursor.value.getFullYear());
const month = computed(() => cursor.value.getMonth());
const pad = number => String(number).padStart(2, '0');
const months = computed(() => Array.from({ length: 12 }, (_, i) => ({ value: `${year.value}-${pad(i + 1)}`, label: `${i + 1}月` })));
const offset = computed(() => (new Date(year.value, month.value, 1).getDay() + 6) % 7);
const days = computed(() => Array.from({ length: new Date(year.value, month.value + 1, 0).getDate() }, (_, i) => ({
  value: `${year.value}-${pad(month.value + 1)}-${pad(i + 1)}`, label: i + 1,
})));
const cells = computed(() => monthView.value ? months.value : days.value);
const display = computed(() => {
  if (!props.modelValue) return props.monthOnly ? '选择月份' : '选择日期';
  const [y, m, d] = props.modelValue.split('-');
  return d ? `${y}年${Number(m)}月${Number(d)}日` : `${y}年${Number(m)}月`;
});
function close(restore = false) {
  open.value = false;
  if (restore) popover.value?.focusTrigger();
}
function focusCell() { nextTick(() => grid.value?.querySelector('[tabindex="0"]')?.focus({ preventScroll: true })); }
function show() {
  if (props.disabled) return;
  const parts = props.modelValue?.split('-').map(Number);
  cursor.value = parts?.[0] && parts[1] ? new Date(parts[0], parts[1] - 1, parts[2] || 1) : new Date();
  monthView.value = props.monthOnly;
  active.value = props.monthOnly ? month.value : cursor.value.getDate() - 1;
  open.value = true;
  focusCell();
}
function navigate(delta) {
  cursor.value = monthView.value ? new Date(year.value + delta, month.value, 1) : new Date(year.value, month.value + delta, 1);
  active.value = Math.min(active.value, cells.value.length - 1);
}
function choose(cell, index) {
  if (monthView.value && !props.monthOnly) {
    cursor.value = new Date(year.value, index, 1);
    monthView.value = false;
    active.value = 0;
    focusCell();
    return;
  }
  emit('update:modelValue', cell.value);
  close(true);
}
function keys(event) {
  const step = monthView.value ? 3 : 7;
  const change = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -step, ArrowDown: step }[event.key];
  if (change == null) return;
  event.preventDefault();
  const target = active.value + change;
  if (target < 0) { navigate(-1); active.value = Math.max(0, cells.value.length + target); }
  else if (target >= cells.value.length) { const overflow = target - cells.value.length; navigate(1); active.value = overflow; }
  else active.value = target;
  focusCell();
}
</script>

<template>
  <PickerPopover ref="popover" :open="open" :min-width="296" @close="close()">
    <template #trigger="{ id }">
      <button :id="props.id" type="button" class="sf-picker-trigger" :class="{ 'is-open': open }" :disabled="disabled"
        :aria-label="`${label}：${display}`" aria-haspopup="dialog" :aria-expanded="open"
        :aria-controls="open ? id : undefined" :aria-invalid="invalid || undefined"
        @click="open ? close() : show()" @keydown.down.prevent="show()">
        <CalendarDays :size="16" class="sf-picker-icon" aria-hidden="true" /><span class="sf-picker-text">{{ display }}</span><ChevronDown :size="15" class="sf-chevron" aria-hidden="true" />
      </button>
    </template>
    <template #default="{ id }">
      <div :id="id" class="sf-calendar" role="dialog" :aria-label="label"
        @keydown.esc.stop.prevent="close(true)" @focusout="event => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close(); }">
        <div class="sf-calendar-header">
          <button type="button" :aria-label="monthView ? '上一年' : '上个月'" @click="navigate(-1)"><ChevronLeft :size="16" /></button>
          <button v-if="!monthOnly" type="button" @click="monthView = !monthView; active = monthView ? month : 0">
            {{ year }}年{{ monthView ? '' : `${month + 1}月` }}
          </button>
          <strong v-else>{{ year }}年</strong>
          <button type="button" :aria-label="monthView ? '下一年' : '下个月'" @click="navigate(1)"><ChevronRight :size="16" /></button>
        </div>
        <div v-if="!monthView" class="sf-calendar-grid sf-week" aria-hidden="true"><span v-for="day in '一二三四五六日'" :key="day">{{ day }}</span></div>
        <div ref="grid" class="sf-calendar-grid" :class="{ 'sf-month-grid': monthView }" @keydown="keys">
          <span v-for="n in monthView ? 0 : offset" :key="'space' + n" aria-hidden="true" />
          <button v-for="(cell, index) in cells" :key="cell.value" type="button" :tabindex="index === active ? 0 : -1"
            :aria-label="cell.value" :aria-pressed="cell.value === modelValue" @focus="active = index" @click="choose(cell, index)">
            {{ cell.label }}<Check v-if="cell.value === modelValue && monthView" :size="13" aria-hidden="true" />
          </button>
        </div>
        <div class="sf-calendar-footer"><button type="button" @click="emit('update:modelValue', ''); close(true)">清除</button></div>
      </div>
    </template>
  </PickerPopover>
</template>
