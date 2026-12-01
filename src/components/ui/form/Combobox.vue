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
    allowAbsent: {
        type: Boolean,
        default: false,
    },
    hideSelected: {
        type: Boolean,
        default: true,
    },
    canClear: {
        type: Boolean,
        default: true,
    },
    canDeselect: {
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
    noOptionsText: {
        type: String,
        default: 'The list is empty',
    },
    noResultsText: {
        type: String,
        default: 'No results found',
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
const validityRef = ref(null);

/*--------------------------------------------------------------------------------------------------------------------*/

const createdOptions = ref(new Map());

/*--------------------------------------------------------------------------------------------------------------------*/

let comboboxInstance = null;

/*--------------------------------------------------------------------------------------------------------------------*/
/* HELPERS                                                                                                            */
/*--------------------------------------------------------------------------------------------------------------------*/

const toValues = (value) => {

    if(props.multiple)
    {
        return Array.isArray(value) ? value : [];
    }

    return value === '' || value === null || value === undefined ? [] : [value];
};

/*--------------------------------------------------------------------------------------------------------------------*/

const createItem = (value, label = String(value), selected = false) => {

    const item = document.createElement('button');

    item.type = 'button';
    item.className = 'menu-item';
    item.dataset.bsValue = value;
    item.textContent = label;
    item.classList.toggle('selected', selected);

    return item;
};

/*--------------------------------------------------------------------------------------------------------------------*/

const focusControl = () => {

    (inputRef.value ?? fieldRef.value)?.focus();
};

/*--------------------------------------------------------------------------------------------------------------------*/
/* COMPUTED                                                                                                           */
/*--------------------------------------------------------------------------------------------------------------------*/

const editable = computed(() => props.multiple || props.searchable || props.allowCustom);

/*--------------------------------------------------------------------------------------------------------------------*/

const options = computed(() => {

    const items = new Map(props.options.map((option) => {

        const item = typeof option === 'object' && option !== null ? option : {value: option};

        return [String(item.value), {value: item.value, label: String(item.label ?? item.value)}];
    }));

    return new Map([...items, ...[...createdOptions.value].filter(([key]) => !items.has(key))]);
});

/*--------------------------------------------------------------------------------------------------------------------*/

const values = computed(() => {

    const selected = toValues(props.modelValue);

    return props.allowAbsent ? selected : selected.filter((value) => options.value.has(String(value)));
});

/*--------------------------------------------------------------------------------------------------------------------*/

const selection = computed(() => new Map(values.value.map((value) => [
    String(value),
    options.value.get(String(value)) ?? {value, label: String(value)},
])));

/*--------------------------------------------------------------------------------------------------------------------*/

const clearable = computed(() => props.canClear && values.value.length > 0 && !props.disabled);

/*--------------------------------------------------------------------------------------------------------------------*/

const inputPlaceholder = computed(() => {

    if(props.multiple || !values.value.length)
    {
        return props.placeholder;
    }

    return selection.value.get(String(values.value[0])).label;
});

/*--------------------------------------------------------------------------------------------------------------------*/
/* SYNCHRONIZATION                                                                                                    */
/*--------------------------------------------------------------------------------------------------------------------*/

const syncValidity = (selected = values.value) => {

    const invalid = props.required && !props.disabled && !selected.length;
    const controlEl = editable.value ? inputRef.value : fieldRef.value;

    const message = invalid ? 'Please select a value.' : '';

    inputRef.value?.setCustomValidity(message);
    validityRef.value?.setCustomValidity(message);

    controlEl?.classList.toggle('is-invalid', invalid);
};

/*--------------------------------------------------------------------------------------------------------------------*/

const syncState = () => {

    if(props.disabled)
    {
        comboboxInstance?.hide();
    }
    else
    {
        comboboxInstance?.update();
    }

    syncValidity();
};

/*--------------------------------------------------------------------------------------------------------------------*/

const syncOptions = () => {

    if(!itemsRef.value)
    {
        return;
    }

    /*----------------------------------------------------------------------------------------------------------------*/

    const selected = selection.value;

    const items = new Map([...options.value, ...selected]);

    /*----------------------------------------------------------------------------------------------------------------*/

    itemsRef.value.parentElement.querySelectorAll(':scope > .menu-item[data-bs-value]').forEach((item) => item.remove());

    itemsRef.value.replaceChildren(...[...items].map(([key, option]) => (
        createItem(key, option.label, selected.has(key))
    )));

    /*----------------------------------------------------------------------------------------------------------------*/

    syncState();
};

/*--------------------------------------------------------------------------------------------------------------------*/
/* EVENTS                                                                                                             */
/*--------------------------------------------------------------------------------------------------------------------*/

const onChange = (event) => {

    const added = event.item?.classList.contains('selected');

    if(props.allowCustom && added && !options.value.has(event.item.dataset.bsValue))
    {
        const value = event.item.dataset.bsValue;

        createdOptions.value.set(value, {value, label: event.item.textContent});
    }

    const keys = toValues(event.value);

    const selected = keys.map((key) => options.value.get(key)?.value ?? selection.value.get(key)?.value ?? key);

    emit('update:modelValue', props.multiple ? selected : (selected[0] ?? null));

    syncValidity(selected);

    if(props.closeOnSelect && added)
    {
        comboboxInstance.hide();
    }
};

/*--------------------------------------------------------------------------------------------------------------------*/

const onFocus = () => {

    comboboxInstance?.update();
};

/*--------------------------------------------------------------------------------------------------------------------*/

const onBlur = (event) => {

    if(!event.target.closest('.nyx-combobox').contains(event.relatedTarget))
    {
        comboboxInstance?.hide();
    }
};

/*--------------------------------------------------------------------------------------------------------------------*/

const onClear = () => {

    comboboxInstance?.clear();

    focusControl();
};

/*--------------------------------------------------------------------------------------------------------------------*/

const onToggle = () => {

    if(!props.disabled)
    {
        comboboxInstance?.toggle();
    }
};

/*--------------------------------------------------------------------------------------------------------------------*/

const onShow = (event) => {

    if(!props.disabled && !event.target.closest('.chip, button'))
    {
        focusControl();

        comboboxInstance?.show();
    }
};

/*--------------------------------------------------------------------------------------------------------------------*/
/* BOOTSTRAP                                                                                                          */
/*--------------------------------------------------------------------------------------------------------------------*/

class ComboboxAdapter extends Combobox {

    _candidateEl = null;
    _selecting = false;

    /*----------------------------------------------------------------------------------------------------------------*/

    update()
    {
        super.update();

        this._filterItems(this._query ?? '');
    }

    /*----------------------------------------------------------------------------------------------------------------*/

    hide()
    {
        if(this._selecting && !props.closeOnSelect)
        {
            return Promise.resolve();
        }

        this._query = null;

        this.update();

        return super.hide();
    }

    /*----------------------------------------------------------------------------------------------------------------*/

    async _showMenu(focus)
    {
        if(this._isDisabled() || this._isShown())
        {
            return;
        }

        this._filterItems(this._query ?? '');

        await this._menuInstance.show(focus);
    }

    /*----------------------------------------------------------------------------------------------------------------*/

    _renderEditor()
    {
        super._renderEditor();

        if(!props.multiple && this._query === null && document.activeElement === this._editor)
        {
            this._editor.value = '';
        }
    }

    /*----------------------------------------------------------------------------------------------------------------*/

    _handleEditorInput(openMenu = true)
    {
        this._query = this._editor.value;

        this._filterItems(this._query);

        this._setActiveItem(null);

        if(openMenu)
        {
            this.show();

            this._setActiveItem(this._getVisibleItems()[0] ?? null);
        }
    }

    /*----------------------------------------------------------------------------------------------------------------*/

    _handleEditorChipFocus(event)
    {
        if(event.key === 'Backspace' && !this._editor.value)
        {
            const item = this._getSelectedItems().at(-1);

            if(item)
            {
                event.preventDefault();

                this.remove(item.dataset.bsValue);
            }

            return;
        }

        super._handleEditorChipFocus(event);
    }

    /*----------------------------------------------------------------------------------------------------------------*/

    _syncCandidate(query)
    {
        const value = query.trim();

        const create = (
            props.allowCustom
            &&
            !!value
            &&
            !options.value.has(value)
            &&
            ![...options.value.values()].some((option) => option.label.toLowerCase() === value.toLowerCase())
        );

        if(this._candidateEl && (!create || this._candidateEl.dataset.bsValue !== value || !itemsRef.value.contains(this._candidateEl)))
        {
            if(!this._candidateEl.classList.contains('selected'))
            {
                this._candidateEl.remove();
            }

            this._candidateEl = null;
        }

        if(create && !this._candidateEl)
        {
            this._candidateEl = createItem(value);

            itemsRef.value.prepend(this._candidateEl);
        }
    }

    /*----------------------------------------------------------------------------------------------------------------*/

    _filterItems(query)
    {
        this._syncCandidate(query);

        super._filterItems(query);

        const items = [...this._menu.querySelectorAll('.menu-item[data-bs-value]')];

        items.forEach((item) => {

            item.hidden = props.multiple && props.hideSelected && item.classList.contains('selected');
        });

        const hasResults = items.some((item) => !item.hidden && item.style.display !== 'none');

        this._noResults.textContent = options.value.size ? props.noResultsText : props.noOptionsText;
        this._noResults.classList.toggle('d-none', hasResults);
    }

    /*----------------------------------------------------------------------------------------------------------------*/

    _getSelectedItems()
    {
        const order = new Map(values.value.map((value, index) => [String(value), index]));

        return super._getSelectedItems().sort((a, b) => (
            (order.get(a.dataset.bsValue) ?? Infinity) - (order.get(b.dataset.bsValue) ?? Infinity)
        ));
    }

    /*----------------------------------------------------------------------------------------------------------------*/

    _selectItem(item)
    {
        this._selecting = true;

        try
        {
            if(props.multiple || !item.classList.contains('selected'))
            {
                super._selectItem(item);
            }
            else if(props.canDeselect)
            {
                this.remove(item.dataset.bsValue);
            }
        }
        finally
        {
            this._selecting = false;
        }
    }
}

/*--------------------------------------------------------------------------------------------------------------------*/

const disposeCombobox = () => {

    comboboxInstance?.dispose();

    comboboxInstance = null;
};

/*--------------------------------------------------------------------------------------------------------------------*/

const initCombobox = () => {

    disposeCombobox();

    syncOptions();

    comboboxInstance = new ComboboxAdapter(fieldRef.value, {
        multiple: props.multiple,
        allowCustom: props.allowCustom,
        search: props.searchable,
        placeholder: props.placeholder,
    });
};

/*--------------------------------------------------------------------------------------------------------------------*/
/* WATCHERS                                                                                                           */
/*--------------------------------------------------------------------------------------------------------------------*/

watch(() => [
    props.options,
    props.modelValue,
    props.allowAbsent,
    props.hideSelected,
    props.noOptionsText,
    props.noResultsText,
], syncOptions, {deep: true, flush: 'post'});

/*--------------------------------------------------------------------------------------------------------------------*/

watch(() => [
    props.required,
    props.disabled,
], syncState, {flush: 'post'});

/*--------------------------------------------------------------------------------------------------------------------*/

watch(() => [
    props.allowCustom,
    props.multiple,
    props.searchable,
    props.placeholder,
], initCombobox, {flush: 'post'});

/*--------------------------------------------------------------------------------------------------------------------*/
/* INITIALIZATION                                                                                                     */
/*--------------------------------------------------------------------------------------------------------------------*/

onMounted(initCombobox);

/*--------------------------------------------------------------------------------------------------------------------*/

onBeforeUnmount(disposeCombobox);

/*--------------------------------------------------------------------------------------------------------------------*/
</script>

<template>

    <!-- *********************************************************************************************************** -->

    <div class="nyx-combobox" v-on="{'change.bs.combobox': onChange}">

        <!-- ******************************************************************************************************* -->

        <button class="form-control form-control-sm combobox-toggle" type="button" :disabled="disabled" :id="id" ref="fieldRef" @click="onToggle" v-if="!editable">

            <span class="combobox-value"></span>

            <i class="bi bi-chevron-down combobox-caret"></i>

        </button>

        <!-- ******************************************************************************************************* -->

        <div class="combobox form-control form-control-sm form-adorn" :class="{'disabled': disabled}" ref="fieldRef" @click="onShow" v-else>

            <div class="flex-fill min-w-0" :class="{'combobox-control border-0 p-0 bg-transparent': multiple}">

                <input class="form-ghost combobox-input" type="text" :placeholder="inputPlaceholder" :disabled="disabled" :readonly="!searchable && !allowCustom" :id="id" ref="inputRef" @focus="onFocus" @blur="onBlur" />

            </div>

            <button class="btn-sm btn-icon btn-link theme-secondary" type="button" @mousedown.prevent @click.stop="onClear" v-if="clearable">
                <i class="bi bi-x-lg"></i>
            </button>

            <i class="bi bi-chevron-down combobox-caret" @click.stop="onToggle" v-if="!multiple"></i>

        </div>

        <!-- ******************************************************************************************************* -->

        <div class="menu">

            <div ref="itemsRef"></div>

            <div class="combobox-no-results d-none">No results</div>

            <button class="menu-item fg-secondary" type="button" @click="onClear" v-if="!editable && clearable">Clear</button>

        </div>

        <!-- ******************************************************************************************************* -->

        <input class="visually-hidden" type="text" :disabled="disabled" tabindex="-1" ref="validityRef" @invalid.prevent="focusControl" />

        <!-- ******************************************************************************************************* -->

    </div>

    <!-- *********************************************************************************************************** -->

</template>

<style scoped>
/*--------------------------------------------------------------------------------------------------------------------*/

.combobox-control {

    --bs-combobox-control-padding-y: var(--bs-btn-input-sm-padding-y);
    --bs-combobox-control-ghost-min-width: 1ch;

    --bs-control-min-height: var(--bs-btn-input-sm-min-height);
    --bs-control-font-size: var(--bs-btn-input-sm-font-size);
    --bs-control-line-height: var(--bs-btn-input-sm-line-height);

    min-block-size: 0;
    outline: 0;
}

/*--------------------------------------------------------------------------------------------------------------------*/

.combobox-caret {

    cursor: pointer;
}

/*--------------------------------------------------------------------------------------------------------------------*/
</style>
