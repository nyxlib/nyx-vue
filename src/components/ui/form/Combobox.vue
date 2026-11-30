<script setup>
/*--------------------------------------------------------------------------------------------------------------------*/

import {ref, watch, computed, onMounted, onBeforeUnmount} from 'vue';

import {Combobox} from 'bootstrap';

import * as uuid from 'uuid';

/*--------------------------------------------------------------------------------------------------------------------*/
/* VARIABLES                                                                                                          */
/*--------------------------------------------------------------------------------------------------------------------*/

const props = defineProps({
    modelValue: {
        type: [String, Number, Boolean, Array],
        default: '',
    },
    options: {
        type: Array,
        default: () => [],
    },
    multiple: {
        type: Boolean,
        default: false,
    },
    searchable: {
        type: Boolean,
        default: true,
    },
    allowCustom: {
        type: Boolean,
        default: false,
    },
    canClear: {
        type: Boolean,
        default: true,
    },
    closeOnSelect: {
        type: Boolean,
        default: true,
    },
    required: {
        type: Boolean,
        default: false,
    },
    disabled: {
        type: Boolean,
        default: false,
    },
    placeholder: {
        type: String,
        default: '',
    },
    id: {
        type: String,
        default: () => `nyx_combobox_${uuid.v4()}`,
    },
});

/*--------------------------------------------------------------------------------------------------------------------*/

const emit = defineEmits([
    'update:modelValue',
]);

/*--------------------------------------------------------------------------------------------------------------------*/

const fieldRef = ref(null);
const itemsRef = ref(null);
const inputRef = ref(null);

/*--------------------------------------------------------------------------------------------------------------------*/

let comboboxInstance = null;

/*--------------------------------------------------------------------------------------------------------------------*/
/* COMPUTED                                                                                                           */
/*--------------------------------------------------------------------------------------------------------------------*/

const editable = computed(() => props.multiple || props.allowCustom);

/*--------------------------------------------------------------------------------------------------------------------*/

const values = computed(() => {

    if(props.multiple)
    {
        return Array.isArray(props.modelValue) ? props.modelValue : [];
    }

    return props.modelValue === '' || props.modelValue === null || props.modelValue === undefined ? [] : [props.modelValue];
});

/*--------------------------------------------------------------------------------------------------------------------*/

const options = computed(() => new Map(props.options.map((option) => {

    const item = typeof option === 'object' && option !== null ? option : {value: option};

    return [String(item.value), {value: item.value, label: String(item.label ?? item.value)}];
})));

/*--------------------------------------------------------------------------------------------------------------------*/
/* FUNCTIONS                                                                                                          */
/*--------------------------------------------------------------------------------------------------------------------*/

const syncValidity = (selected = values.value) => {

    const invalid = props.required && !props.disabled && !selected.length;
    const controlEl = editable.value ? inputRef.value : fieldRef.value;

    inputRef.value?.setCustomValidity(invalid ? 'Please select a value.' : '');

    controlEl?.classList.toggle('is-invalid', invalid);
};

/*--------------------------------------------------------------------------------------------------------------------*/

const syncOptions = () => {

    if(!itemsRef.value)
    {
        return;
    }

    /*----------------------------------------------------------------------------------------------------------------*/

    const selected = new Map(values.value.map((value) => [String(value), options.value.get(String(value)) ?? {value, label: String(value)}]));

    const items = props.multiple ? new Map([...selected, ...options.value]) : new Map([...options.value, ...selected]);

    /*----------------------------------------------------------------------------------------------------------------*/

    itemsRef.value.parentElement.querySelectorAll(':scope > .menu-item[data-bs-value]').forEach((item) => item.remove());

    itemsRef.value.replaceChildren(...[...items].map(([key, option]) => {

        const item = document.createElement('button');

        item.type = 'button';
        item.className = 'menu-item';
        item.dataset.bsValue = key;
        item.textContent = option.label;
        item.classList.toggle('selected', selected.has(key));

        return item;
    }));

    /*----------------------------------------------------------------------------------------------------------------*/

    comboboxInstance?.update();

    syncValidity();
};

/*--------------------------------------------------------------------------------------------------------------------*/

const onRemove = (event) => {

    if(!props.canClear && (props.multiple || !props.allowCustom))
    {
        event.preventDefault();
    }
};

/*--------------------------------------------------------------------------------------------------------------------*/

const onChange = (event) => {

    const keys = props.multiple ? event.value : (event.value === '' ? [] : [event.value]);

    const selected = keys.map((key) => options.value.get(key)?.value ?? values.value.find((value) => String(value) === key) ?? key);

    emit('update:modelValue', props.multiple ? selected : (selected[0] ?? ''));

    syncValidity(selected);

    if(props.closeOnSelect)
    {
        comboboxInstance.hide();
    }
};

/*--------------------------------------------------------------------------------------------------------------------*/

const onBlur = (event) => {

    if(props.multiple || !props.allowCustom || values.value.length || event.relatedTarget?.closest('.menu'))
    {
        return;
    }

    comboboxInstance?.add(event.target.value.trim());
};

/*--------------------------------------------------------------------------------------------------------------------*/

const toggleMenu = () => {

    if(!props.disabled)
    {
        comboboxInstance?.toggle();
    }
};

/*--------------------------------------------------------------------------------------------------------------------*/

const showMenu = (event) => {

    if(props.disabled || event.target.closest('.chip'))
    {
        return;
    }

    inputRef.value.focus();

    comboboxInstance?.show();
};

/*--------------------------------------------------------------------------------------------------------------------*/

const initCombobox = () => {

    comboboxInstance?.dispose();

    comboboxInstance = null;

    syncOptions();

    comboboxInstance = new Combobox(fieldRef.value, {
        multiple: props.multiple,
        allowCustom: props.allowCustom,
        createOnBlur: props.multiple && props.allowCustom,
        search: props.searchable,
        placeholder: props.placeholder,
    });
};

/*--------------------------------------------------------------------------------------------------------------------*/
/* WATCHERS                                                                                                           */
/*--------------------------------------------------------------------------------------------------------------------*/

watch(() => [props.options, props.modelValue], syncOptions, {deep: true, flush: 'post'});

watch(() => [props.required, props.disabled], () => {

    comboboxInstance?.update();

    if(props.disabled)
    {
        comboboxInstance?.hide();
    }

    syncValidity();

}, {flush: 'post'});

watch(() => [props.allowCustom, props.multiple, props.searchable, props.placeholder], initCombobox, {flush: 'post'});

/*--------------------------------------------------------------------------------------------------------------------*/
/* INITIALIZATION                                                                                                     */
/*--------------------------------------------------------------------------------------------------------------------*/

onMounted(initCombobox);

/*--------------------------------------------------------------------------------------------------------------------*/

onBeforeUnmount(() => {

    comboboxInstance?.dispose();
});

/*--------------------------------------------------------------------------------------------------------------------*/
</script>

<template>

    <!-- *********************************************************************************************************** -->

    <div class="nyx-combobox" v-on="{'remove.bs.combobox': onRemove, 'change.bs.combobox': onChange}">

        <!-- ******************************************************************************************************* -->

        <button class="form-control form-control-sm combobox-toggle" type="button" :disabled="disabled" :id="id" ref="fieldRef" @click="toggleMenu" v-if="!editable">

            <span class="combobox-value"></span>

            <i class="bi bi-chevron-down combobox-caret"></i>

        </button>

        <!-- ******************************************************************************************************* -->

        <div :class="[multiple ? 'combobox-control' : 'combobox form-control form-control-sm form-adorn', {'disabled': disabled}]" ref="fieldRef" @click="showMenu" v-else>

            <input class="form-ghost combobox-input" type="text" :placeholder="placeholder" :disabled="disabled" :readonly="!searchable && !allowCustom" :id="id" ref="inputRef" @blur="onBlur" />

            <i class="bi bi-chevron-down combobox-caret" @click.stop="toggleMenu" v-if="!multiple"></i>

        </div>

        <!-- ******************************************************************************************************* -->

        <div class="menu">

            <div class="combobox-search" v-if="!editable && searchable">
                <input class="form-control form-control-sm combobox-search-input" type="search" placeholder="Search..." :disabled="disabled" />
            </div>

            <div ref="itemsRef"></div>

            <div class="combobox-no-results d-none">No results</div>

            <button class="menu-item fg-secondary" type="button" @click="comboboxInstance.clear()" v-if="!editable && canClear && values.length">Clear</button>

        </div>

        <!-- ******************************************************************************************************* -->

        <input class="visually-hidden" type="text" :disabled="disabled" tabindex="-1" ref="inputRef" @invalid.prevent="fieldRef.focus()" v-if="!editable" />

        <!-- ******************************************************************************************************* -->

    </div>

    <!-- *********************************************************************************************************** -->

</template>

<style scoped>
/*--------------------------------------------------------------------------------------------------------------------*/

.combobox-control {

    --bs-combobox-control-padding-x: var(--bs-btn-input-sm-padding-x);
    --bs-combobox-control-padding-y: var(--bs-btn-input-sm-padding-y);

    --bs-control-min-height: var(--bs-btn-input-sm-min-height);
    --bs-control-font-size: var(--bs-btn-input-sm-font-size);
    --bs-control-line-height: var(--bs-btn-input-sm-line-height);
}

/*--------------------------------------------------------------------------------------------------------------------*/

.combobox-caret {

    cursor: pointer;
}

/*--------------------------------------------------------------------------------------------------------------------*/
</style>
