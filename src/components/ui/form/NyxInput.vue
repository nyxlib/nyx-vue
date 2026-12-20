<script setup>
/*--------------------------------------------------------------------------------------------------------------------*/

import {computed} from 'vue';

import * as uuid from 'uuid';

/*--------------------------------------------------------------------------------------------------------------------*/

import useNyxStore from '../../../stores/nyx.js';

import Combobox from './Combobox.vue';

/*--------------------------------------------------------------------------------------------------------------------*/
/* VARIABLES                                                                                                          */
/*--------------------------------------------------------------------------------------------------------------------*/

const nyxStore = useNyxStore();

/*--------------------------------------------------------------------------------------------------------------------*/

const props = defineProps({
    type: {
        type: String,
        required: true,
    },
    min: {
        type: [Number, String],
        default: undefined,
    },
    max: {
        type: [Number, String],
        default: undefined,
    },
    step: {
        type: [Number, String],
        default: undefined,
    },
    placeholder: {
        type: String,
        default: '',
    },
    id: {
        type: String,
        default: () => uuid.v4(),
    },
    modelValue: {
        type: Object,
        default: () => ({
            mode: 'val',
            val: '',
            var: '',
        }),
    },
});

/*--------------------------------------------------------------------------------------------------------------------*/

const emit = defineEmits(['update:modelValue']);

/*--------------------------------------------------------------------------------------------------------------------*/
/* COMPUTED                                                                                                           */
/*--------------------------------------------------------------------------------------------------------------------*/

const nyxVal = computed({

    get: () => props.modelValue.val ?? '',
    set: (x) => {

        emit('update:modelValue', {
            mode: 'val',
            var: props.modelValue.var ?? '',
            val: x,
        });
    },
});

/*--------------------------------------------------------------------------------------------------------------------*/

const nyxVar = computed({

    get: () => props.modelValue.var ?? '',
    set: (x) => {

        emit('update:modelValue', {
            mode: 'var',
            val: props.modelValue.val ?? '',
            var: x,
        });
    },
});

/*--------------------------------------------------------------------------------------------------------------------*/
/* FUNCTIONS                                                                                                          */
/*--------------------------------------------------------------------------------------------------------------------*/

const toggle = () => {

    emit('update:modelValue', {
        mode: props.modelValue.mode !== 'val' ? 'val' : 'var',
        val: props.modelValue.val ?? '',
        var: props.modelValue.var ?? '',
    });
};

/*--------------------------------------------------------------------------------------------------------------------*/
</script>

<template>

    <!-- *********************************************************************************************************** -->

    <div class="input-group input-group-sm">

        <!-- ******************************************************************************************************* -->

        <input class="form-control"
               :type="type"
               :min="parseFloat(min)"
               :max="parseFloat(max)"
               :step="parseFloat(step)"
               :placeholder="placeholder"
               :readonly="modelValue.mode === 'var'"
               :id="id"
               v-model.number="nyxVal"
               v-if="type === 'number'"
        />

        <!-- ******************************************************************************************************* -->

        <input class="form-control"
               :type="type"
               :placeholder="placeholder"
               :readonly="modelValue.mode === 'var'"
               :id="id"
               v-model.trim="nyxVal"
               v-if="type !== 'number'"
        />

        <!-- ******************************************************************************************************* -->

        <combobox :options="nyxStore.variableDefs"
                  :allow-absent="true"
                  :id="id"
                  v-model="nyxVar"
                  v-if="modelValue.mode === 'var'"
        />

        <!-- ******************************************************************************************************* -->

        <button class="btn-sm" :class="[{'btn-outline theme-secondary': modelValue.mode === 'val', 'btn-outline theme-primary': modelValue.mode === 'var'}]" type="button" @click="toggle">
            <i class="bi bi-braces"></i>
        </button>

        <!-- ******************************************************************************************************* -->

    </div>

    <!-- *********************************************************************************************************** -->

</template>
