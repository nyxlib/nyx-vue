<script setup>
/*--------------------------------------------------------------------------------------------------------------------*/

import {ref, watch, computed, normalizeClass, onMounted, onUnmounted} from 'vue';

import {time, Calendar} from 'vanilla-calendar-pro';

import {parse, format, isValid} from 'date-fns';

/*--------------------------------------------------------------------------------------------------------------------*/

import 'vanilla-calendar-pro/styles/time.css';

/*--------------------------------------------------------------------------------------------------------------------*/
/* VARIABLES                                                                                                          */
/*--------------------------------------------------------------------------------------------------------------------*/

const props = defineProps({
    mode: {
        type: String,
        default: 'datetime',
        validator: (value) => ['date', 'time', 'datetime'].includes(value),
    },
    inline: {
        type: Boolean,
        default: true,
    },
    class: {
        type: [String, Array, Object],
        default: null,
    },
    modelValue: {
        type: Date,
        default: null,
    },
});

/*--------------------------------------------------------------------------------------------------------------------*/

const emit = defineEmits([
    'update:modelValue',
    'date-change',
]);

/*--------------------------------------------------------------------------------------------------------------------*/

let value = null;

/*--------------------------------------------------------------------------------------------------------------------*/

const targetRef = ref(null);

let inputEl = null;

let calendarInstance = null;

/*--------------------------------------------------------------------------------------------------------------------*/
/* COMPUTED                                                                                                           */
/*--------------------------------------------------------------------------------------------------------------------*/

const pattern = computed(() => ({
    date: 'yyyy-MM-dd',
    time: 'HH:mm:ss',
    datetime: 'yyyy-MM-dd HH:mm:ss',
})[props.mode]);

/*--------------------------------------------------------------------------------------------------------------------*/

const calendarClass = computed(() => normalizeClass([
    'vc',
    'nyx-datetime-calendar',
    props.inline && props.class,
]));

/*--------------------------------------------------------------------------------------------------------------------*/
/* FUNCTIONS                                                                                                          */
/*--------------------------------------------------------------------------------------------------------------------*/

const updateInput = () => {

    if(inputEl)
    {
        inputEl.value = value ? format(value, pattern.value) : '';

        inputEl.setCustomValidity('');
    }
};

/*--------------------------------------------------------------------------------------------------------------------*/

const syncValue = (newValue) => {

    /*------------------------------------------------------------------------------------------------------------*/

    value = isValid(newValue) ? new Date(newValue) : null;

    /*----------------------------------------------------------------------------------------------------------------*/

    calendarInstance?.set({
        selectedDates: value && props.mode !== 'time' ? [value] : [],
        ...(props.mode !== 'date' ? {
            selectedTime: value ? format(value, 'HH:mm:ss') : '00:00:00',
        } : {}),
        ...(value ? {
            selectedYear: value.getFullYear(),
            selectedMonth: value.getMonth(),
        } : {}),
    });

    /*----------------------------------------------------------------------------------------------------------------*/

    updateInput();

    /*----------------------------------------------------------------------------------------------------------------*/
};

/*--------------------------------------------------------------------------------------------------------------------*/

const emitValue = (newValue) => {

    /*----------------------------------------------------------------------------------------------------------------*/

    value = newValue;

    updateInput();

    /*----------------------------------------------------------------------------------------------------------------*/

    emit('update:modelValue', value ? new Date(value) : null);

    emit('date-change', value ? new Date(value) : null);

    /*----------------------------------------------------------------------------------------------------------------*/
};

/*--------------------------------------------------------------------------------------------------------------------*/

const selectValue = (self, _, isError = false) => {

    if(isError)
    {
        return;
    }

    /*----------------------------------------------------------------------------------------------------------------*/

    const date = self.context.selectedDates[0];
    const time = self.context.selectedTime;

    const text = {
        date: date,
        time: time,
        datetime: date && `${date} ${time}`,
    }[props.mode];

    /*----------------------------------------------------------------------------------------------------------------*/

    emitValue(text ? parse(text, pattern.value, value ?? new Date()) : null);

    if(props.mode === 'date')
    {
        self.hide();
    }

    /*----------------------------------------------------------------------------------------------------------------*/
};

/*--------------------------------------------------------------------------------------------------------------------*/

const changeInput = () => {

    /*----------------------------------------------------------------------------------------------------------------*/

    const text = inputEl.value.trim();

    const date = text ? parse(text, pattern.value, value ?? new Date()) : null;

    if(text && (!isValid(date) || format(date, pattern.value) !== text))
    {
        inputEl.setCustomValidity(`Use ${pattern.value}.`);

        return;
    }

    /*----------------------------------------------------------------------------------------------------------------*/

    syncValue(date);

    emitValue(value);

    /*----------------------------------------------------------------------------------------------------------------*/
};

/*--------------------------------------------------------------------------------------------------------------------*/
/* CALENDAR                                                                                                           */
/*--------------------------------------------------------------------------------------------------------------------*/

const destroyCalendar = () => {

    calendarInstance?.destroy();

    calendarInstance = null;

    inputEl = null;
};

/*--------------------------------------------------------------------------------------------------------------------*/

const createCalendar = () => {

    /*----------------------------------------------------------------------------------------------------------------*/

    inputEl = props.inline ? null : targetRef.value;

    /*----------------------------------------------------------------------------------------------------------------*/

    calendarInstance = new Calendar(targetRef.value, {
        /*------------------------------------------------------------------------------------------------------------*/

        extensions: props.mode === 'date' ? [/**/] : [time],
        inputMode: !props.inline,
        locale: 'en-US',
        themeAttrDetect: '[data-bs-theme]',

        /*------------------------------------------------------------------------------------------------------------*/

        styles: {
            calendar: calendarClass.value,
        },

        /*------------------------------------------------------------------------------------------------------------*/

        selectionDatesMode: props.mode === 'time' ? false : 'single',
        selectionTimeMode: props.mode === 'date' ? false : (((24))),
        onClickDate: selectValue,
        onChangeTime: selectValue,

        /*------------------------------------------------------------------------------------------------------------*/

        layouts: {
            default: props.mode === 'time' ? '<#ControlTime />' : '',
        },

        /*------------------------------------------------------------------------------------------------------------*/
    });

    /*----------------------------------------------------------------------------------------------------------------*/

    syncValue(props.modelValue);

    calendarInstance.init();

    /*----------------------------------------------------------------------------------------------------------------*/
};

/*--------------------------------------------------------------------------------------------------------------------*/
/* WATCHERS                                                                                                           */
/*--------------------------------------------------------------------------------------------------------------------*/

watch([
    () => props.mode,
    () => props.inline,
    () => props.modelValue,
    calendarClass,
], ([mode, inline, newValue, classes], [oldMode, oldInline]) => {

    if(mode !== oldMode || inline !== oldInline)
    {
        destroyCalendar();

        createCalendar();
    }
    else
    {
        calendarInstance.styles.calendar = classes;

        if((newValue?.getTime() ?? null) !== (value?.getTime() ?? null))
        {
            syncValue(newValue);
        }
    }

}, {
    flush: 'post',
});

/*--------------------------------------------------------------------------------------------------------------------*/
/* INITIALIZATION                                                                                                     */
/*--------------------------------------------------------------------------------------------------------------------*/

onMounted(createCalendar);

/*--------------------------------------------------------------------------------------------------------------------*/

onUnmounted(destroyCalendar);

/*--------------------------------------------------------------------------------------------------------------------*/
</script>

<template>

    <!-- *********************************************************************************************************** -->

    <div :class="calendarClass" ref="targetRef" :key="mode" v-if="inline"></div>

    <!-- *********************************************************************************************************** -->

    <input type="text" :class="props.class" :placeholder="pattern" ref="targetRef" :key="`input-${mode}`" @change="changeInput" v-else />

    <!-- *********************************************************************************************************** -->

</template>

<style>
/*--------------------------------------------------------------------------------------------------------------------*/

.nyx-datetime-calendar [data-vc="time"] {

    --vc-focus-outline-color: var(--bs-focus-ring-color);
    --vc-time-border-color: var(--bs-datepicker-border-color);
    --vc-time-separator-color: var(--bs-datepicker-color);
    --vc-time-input-bg: var(--bs-datepicker-bg);
    --vc-time-input-color: var(--bs-datepicker-color);
    --vc-time-input-bg-hover: var(--bs-datepicker-day-hover-bg);
    --vc-time-range-bg: var(--bs-datepicker-bg);
    --vc-time-range-track-color: var(--bs-datepicker-border-color);
    --vc-time-range-thumb-bg: var(--bs-datepicker-day-selected-bg);
    --vc-time-range-thumb-border: var(--bs-datepicker-day-selected-bg);
    --vc-time-range-thumb-border-hover: var(--bs-datepicker-day-selected-bg);
}

/*--------------------------------------------------------------------------------------------------------------------*/

.nyx-datetime-calendar > [data-vc="time"]:first-child {

    margin-top: 0;
    padding-top: 0;
    border-top: 0;
}

/*--------------------------------------------------------------------------------------------------------------------*/

.nyx-datetime-calendar[data-vc-input][data-vc-position="bottom"] {

    margin-block-start: +.25rem;
}

/*--------------------------------------------------------------------------------------------------------------------*/

.nyx-datetime-calendar[data-vc-input][data-vc-position="top"] {

    margin-block-start: -.25rem;
}

/*--------------------------------------------------------------------------------------------------------------------*/
</style>
