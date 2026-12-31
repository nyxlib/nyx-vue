<script>
/*--------------------------------------------------------------------------------------------------------------------*/
/* PATTERNS                                                                                                           */
/*--------------------------------------------------------------------------------------------------------------------*/

const DATE_PATTERN = 'yyyy-MM-dd';
const CALENDAR_TIME_PATTERN = 'HH:mm';
const SECONDS_PATTERN = 'ss';
const OFFSET_PATTERN = 'xxx';

/*--------------------------------------------------------------------------------------------------------------------*/

const buildDateTimeValues = (date, hoursMinutes, seconds) => {

    const time = `${hoursMinutes}:${seconds}`;

    return {
        date: date,
        time: time,
        datetime: date && `${date} ${time}`,
    };
};

/*--------------------------------------------------------------------------------------------------------------------*/

const PATTERNS = buildDateTimeValues(DATE_PATTERN, CALENDAR_TIME_PATTERN, SECONDS_PATTERN);

/*--------------------------------------------------------------------------------------------------------------------*/
</script>

<script setup>
/*--------------------------------------------------------------------------------------------------------------------*/

import {ref, watch, computed, normalizeClass, onMounted, onUnmounted} from 'vue';

import {time, Calendar} from 'vanilla-calendar-pro';

import {parse, format, isValid} from 'date-fns';

import {TZDate} from '@date-fns/tz';

/*--------------------------------------------------------------------------------------------------------------------*/

import 'vanilla-calendar-pro/styles/time.css';

/*--------------------------------------------------------------------------------------------------------------------*/
/* VARIABLES                                                                                                          */
/*--------------------------------------------------------------------------------------------------------------------*/

const props = defineProps({
    mode: {
        type: String,
        default: 'datetime',
        validator: (value) => Object.keys(PATTERNS).includes(value),
    },
    timeZone: {
        type: String,
        default: null,
    },
    inline: {
        type: Boolean,
        default: false,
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

const pattern = computed(() => PATTERNS[props.mode]);

/*--------------------------------------------------------------------------------------------------------------------*/

const calendarClass = computed(() => normalizeClass([
    'vc',
    'nyx-datetime-calendar',
    props.inline && props.class,
]));

/*--------------------------------------------------------------------------------------------------------------------*/
/* FUNCTIONS                                                                                                          */
/*--------------------------------------------------------------------------------------------------------------------*/

const localDate = (date = Date.now()) => props.timeZone ? new TZDate(date, props.timeZone) : new Date(date);

/*--------------------------------------------------------------------------------------------------------------------*/

const parseValue = (text) => {

    const reference = value ?? localDate();

    /*----------------------------------------------------------------------------------------------------------------*/

    const read = (input, inputPattern) => {

        const date = parse(input, inputPattern, reference);

        return isValid(date) && format(date, pattern.value) === text ? date : null;
    };

    /*----------------------------------------------------------------------------------------------------------------*/

    if(!value || props.mode === 'date')
    {
        return read(text, pattern.value);
    }

    /* Prefer the previous UTC offset when a local time occurs twice. */

    const offset = format(value, OFFSET_PATTERN);

    return read(text + offset, pattern.value + OFFSET_PATTERN) ?? read(text, pattern.value);
};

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

    const today = localDate();

    value = isValid(newValue) ? localDate(newValue) : null;

    /*----------------------------------------------------------------------------------------------------------------*/

    calendarInstance?.set({
        dateToday: format(today, DATE_PATTERN),
        selectedDates: value && props.mode !== 'time' ? [format(value, DATE_PATTERN)] : [],
        selectedYear: (value ?? today).getFullYear(),
        selectedMonth: (value ?? today).getMonth(),
        ...(props.mode !== 'date' ? {
            selectedTime: value ? format(value, CALENDAR_TIME_PATTERN) : '00:00',
        } : {}),
    });

    /*----------------------------------------------------------------------------------------------------------------*/

    updateInput();

    /*----------------------------------------------------------------------------------------------------------------*/
};

/*--------------------------------------------------------------------------------------------------------------------*/

const changeValue = (text, fromCalendar) => {

    if(!text && inputEl?.required)
    {
        syncValue(value);

        return;
    }

    /*----------------------------------------------------------------------------------------------------------------*/

    const date = text ? parseValue(text) : null;

    if(text && !date)
    {
        inputEl?.setCustomValidity(`Enter a valid local date or time using ${pattern.value}.`);
        inputEl?.reportValidity();

        if(fromCalendar)
        {
            syncValue(value);
        }

        return;
    }

    /*----------------------------------------------------------------------------------------------------------------*/

    if(fromCalendar)
    {
        value = date;

        updateInput();
    }
    else
    {
        syncValue(date);
    }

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

    const values = buildDateTimeValues(
        self.context.selectedDates[0],
        self.context.selectedTime,
        value ? format(value, SECONDS_PATTERN) : '00'
    );

    /*----------------------------------------------------------------------------------------------------------------*/

    changeValue(values[props.mode], true);

    if(props.mode === 'date')
    {
        self.hide();
    }

    /*----------------------------------------------------------------------------------------------------------------*/
};

/*--------------------------------------------------------------------------------------------------------------------*/

const changeInput = () => {

    changeValue(inputEl.value.trim(), false);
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
    () => props.timeZone,
    () => props.modelValue,
    calendarClass,
], ([mode, inline, timeZone, newValue, classes], [oldMode, oldInline, oldTimeZone]) => {

    if(mode !== oldMode || inline !== oldInline)
    {
        destroyCalendar();

        createCalendar();
    }
    else
    {
        calendarInstance.styles.calendar = classes;

        if(timeZone !== oldTimeZone || (newValue?.getTime() ?? null) !== (value?.getTime() ?? null))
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
