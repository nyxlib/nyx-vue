<script setup>
/*--------------------------------------------------------------------------------------------------------------------*/

import {ref, watch, onMounted, onBeforeUnmount} from 'vue';

import {Combobox} from 'bootstrap';

import * as uuid from 'uuid';

/*--------------------------------------------------------------------------------------------------------------------*/
/* VARIABLES                                                                                                          */
/*--------------------------------------------------------------------------------------------------------------------*/

const props = defineProps({
    modelValue: {
        type: String,
        default: '',
    },
    options: {
        type: Array,
        default: () => [],
    },
    allowCustom: {
        type: Boolean,
        default: false,
    },
    placeholder: {
        type: String,
        default: '',
    },
    label: {
        type: String,
        default: 'Select a value',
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
const menuRef = ref(null);

/*--------------------------------------------------------------------------------------------------------------------*/

let comboboxInstance = null;

/*--------------------------------------------------------------------------------------------------------------------*/
/* FUNCTIONS                                                                                                          */
/*--------------------------------------------------------------------------------------------------------------------*/

// Bootstrap owns chips and menu contents; Vue owns the surrounding component.
// Keep a saved reference visible even before its device or variable reconnects.
const syncOptions = () => {

    if(!menuRef.value)
    {
        return;
    }

    /*----------------------------------------------------------------------------------------------------------------*/

    const options = new Map(props.options.map(option => [String(option.value), String(option.label)]));

    if(props.modelValue && !options.has(props.modelValue))
    {
        options.set(props.modelValue, props.modelValue);
    }

    /*----------------------------------------------------------------------------------------------------------------*/

    menuRef.value.replaceChildren(...[...options].map(([value, label]) => {

        const item = document.createElement('button');

        item.type = 'button';
        item.className = 'menu-item';
        item.dataset.bsValue = value;
        item.textContent = label;
        item.classList.toggle('selected', value === props.modelValue);

        return item;
    }));

    /*----------------------------------------------------------------------------------------------------------------*/

    comboboxInstance?.update();
};

/*--------------------------------------------------------------------------------------------------------------------*/

// Multiple mode supplies the removable chip. Clear the previous option before
// Bootstrap commits an addition, keeping the public value a single string.
const onAdd = () => {

    for(const item of menuRef.value.querySelectorAll('.selected'))
    {
        item.classList.remove('selected');
        item.setAttribute('aria-selected', 'false');
    }
};

/*--------------------------------------------------------------------------------------------------------------------*/

const onChange = (event) => {

    emit('update:modelValue', event.value[0] ?? '');
    void comboboxInstance.hide();
};

/*--------------------------------------------------------------------------------------------------------------------*/
/* WATCHERS                                                                                                           */
/*--------------------------------------------------------------------------------------------------------------------*/

watch(() => [props.options, props.modelValue], syncOptions, {deep: true, flush: 'post'});

/*--------------------------------------------------------------------------------------------------------------------*/
/* INITIALIZATION                                                                                                     */
/*--------------------------------------------------------------------------------------------------------------------*/

onMounted(() => {

    syncOptions();

    fieldRef.value.addEventListener('add.bs.combobox', onAdd);
    fieldRef.value.addEventListener('change.bs.combobox', onChange);

    comboboxInstance = new Combobox(fieldRef.value, {
        multiple: true,
        allowCustom: props.allowCustom,
    });
});

/*--------------------------------------------------------------------------------------------------------------------*/

onBeforeUnmount(() => {

    fieldRef.value.removeEventListener('add.bs.combobox', onAdd);
    fieldRef.value.removeEventListener('change.bs.combobox', onChange);

    comboboxInstance?.dispose();
});

/*--------------------------------------------------------------------------------------------------------------------*/
</script>

<template>

    <!-- *********************************************************************************************************** -->

    <div class="nyx-combobox">

        <div class="combobox-control" ref="fieldRef">

            <input class="form-ghost combobox-input" type="text" :placeholder="placeholder" :aria-label="label" :id="id" />

        </div>

        <div class="menu" :aria-label="label" ref="menuRef"></div>

    </div>

    <!-- *********************************************************************************************************** -->

</template>
