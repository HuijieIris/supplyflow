<script setup>
import { computed, nextTick, ref, watch } from 'vue';
import { Building2, Check, ChevronDown, FileText, Search } from 'lucide-vue-next';
import PickerPopover from './PickerPopover.vue';

const props = defineProps({
  modelValue: [String, Number], options: { type: Array, default: () => [] },
  label: String, id: String, placeholder: { type: String, default: '请选择' },
  variant: { type: String, default: 'plain' }, group: String, disabled: Boolean, invalid: Boolean,
});
const emit = defineEmits(['update:modelValue', 'change']);
const open = ref(false);
const expanded = ref(true);
const search = ref('');
const active = ref(-1);
const items = ref(null);
const field = ref(null);
const popover = ref(null);
const options = computed(() => props.options.map(option => typeof option === 'object' ? option : { value: option, label: option }));
const selected = computed(() => options.value.find(option => option.value === props.modelValue));
const visible = computed(() => {
  const term = search.value.trim().toLowerCase();
  return options.value.filter(option => !term || String(option.label).toLowerCase().includes(term));
});
const rows = computed(() => expanded.value || search.value ? visible.value : visible.value.filter(row => row.root));
const icon = computed(() => props.variant === 'tree' ? Building2 : props.variant === 'rich' ? FileText : null);

function close(restore = false) {
  open.value = false;
  if (restore) popover.value?.focusTrigger();
}
async function show(last = false) {
  if (props.disabled) return;
  search.value = '';
  expanded.value = true;
  const index = rows.value.findIndex(row => row.value === props.modelValue);
  active.value = index >= 0 ? index : last ? rows.value.length - 1 : 0;
  open.value = true;
  await nextTick();
  (field.value || items.value)?.focus({ preventScroll: true });
  reveal();
}
function choose(option) {
  if (!option || option.disabled) return;
  if (option.value !== props.modelValue) {
    emit('update:modelValue', option.value);
    emit('change', option.value);
  }
  close(true);
}
function reveal() {
  items.value?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' });
}
function keys(event) {
  if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(true); return; }
  if (event.key === 'Tab') { popover.value?.focusTrigger(); close(); return; }
  if (event.key === 'Enter') { event.preventDefault(); choose(rows.value[active.value]); return; }
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
  if (event.target === field.value && ['Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  if (!rows.value.length) return;
  const last = rows.value.length - 1;
  active.value = event.key === 'Home' ? 0 : event.key === 'End' ? last :
    (active.value + (event.key === 'ArrowDown' ? 1 : -1) + rows.value.length) % rows.value.length;
  nextTick(reveal);
}
watch(search, () => { active.value = rows.value.length ? 0 : -1; });
watch(() => props.disabled, disabled => { if (disabled) close(); });
</script>

<template>
  <PickerPopover ref="popover" :open="open" :min-width="variant === 'plain' ? 180 : 280" @close="close()">
    <template #trigger="{ id: popupId }">
      <button :id="id" type="button" class="sf-picker-trigger" :class="{ 'is-open': open }"
        :aria-label="label ? `${label}：${selected?.label ?? placeholder}` : undefined"
        :aria-haspopup="variant === 'tree' ? 'tree' : 'listbox'" :aria-expanded="open"
        :aria-controls="open ? popupId : undefined" :aria-invalid="invalid || undefined" :disabled="disabled"
        @click="open ? close() : show()" @keydown.down.prevent="show()" @keydown.up.prevent="show(true)">
        <component :is="icon" v-if="icon" :size="16" class="sf-picker-icon" aria-hidden="true" />
        <span v-if="selected?.tone" class="sf-status-dot" :data-tone="selected.tone" aria-hidden="true" />
        <span class="sf-picker-text" :title="selected?.label">{{ selected?.label ?? placeholder }}</span>
        <span v-if="selected?.version" class="sf-version">{{ selected.version }}</span>
        <ChevronDown :size="15" class="sf-chevron" aria-hidden="true" />
      </button>
    </template>
    <template #default="{ id: popupId }">
      <div @keydown="keys">
        <div v-if="variant === 'tree'" class="sf-picker-search">
          <Search :size="15" aria-hidden="true" />
          <input ref="field" v-model="search" placeholder="搜索园区" aria-label="搜索园区"
            role="combobox" aria-autocomplete="list" aria-expanded="true" aria-haspopup="tree" :aria-controls="popupId"
            :aria-activedescendant="rows[active] ? popupId + '-' + active : undefined" />
        </div>
        <button v-if="group" type="button" class="sf-picker-group" :aria-expanded="expanded || !!search"
          :aria-controls="popupId" @keydown.enter.stop @click="expanded = !expanded; active = 0">
          <ChevronDown :size="14" :class="{ 'sf-collapsed': !expanded && !search }" aria-hidden="true" />{{ group }}
        </button>
        <div :id="popupId" ref="items" class="sf-picker-options" :role="variant === 'tree' ? 'tree' : 'listbox'"
          tabindex="-1" :aria-label="label || placeholder" :aria-activedescendant="rows[active] ? popupId + '-' + active : undefined">
          <div v-for="(option, index) in rows" :id="popupId + '-' + index" :key="option.value" class="sf-picker-option"
            :role="variant === 'tree' ? 'treeitem' : 'option'" :aria-selected="option.value === modelValue"
            :aria-disabled="option.disabled || undefined" :data-active="index === active"
            @pointermove="active = index" @click="choose(option)">
            <component :is="icon" v-if="icon" :size="16" class="sf-picker-icon" aria-hidden="true" />
            <span v-if="option.tone" class="sf-status-dot" :data-tone="option.tone" aria-hidden="true" />
            <span class="sf-option-copy"><span :title="option.label">{{ option.label }}</span><small v-if="option.description">{{ option.description }}</small></span>
            <span v-if="option.version" class="sf-version">{{ option.version }}</span>
            <Check v-if="option.value === modelValue" :size="16" class="sf-check" aria-hidden="true" />
          </div>
        </div>
        <p v-if="!rows.length" class="sf-picker-empty" role="status">{{ search ? '没有匹配的园区' : expanded ? '暂无选项' : '已收起园区列表' }}</p>
      </div>
    </template>
  </PickerPopover>
</template>
