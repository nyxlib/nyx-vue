<script setup>
/*--------------------------------------------------------------------------------------------------------------------*/

import {watch, reactive} from 'vue';

/*--------------------------------------------------------------------------------------------------------------------*/

import Combobox from './ui/form/Combobox.vue';

/*--------------------------------------------------------------------------------------------------------------------*/

import useNyxStore from '../stores/nyx';

/*--------------------------------------------------------------------------------------------------------------------*/
/* VARIABLES                                                                                                          */
/*--------------------------------------------------------------------------------------------------------------------*/

const nyxStore = useNyxStore();

/*--------------------------------------------------------------------------------------------------------------------*/

const props = defineProps({
    modelValue: {
        type: Object,
        required: true,
    },
});

/*--------------------------------------------------------------------------------------------------------------------*/

const emit = defineEmits([
    'update:modelValue'
]);

/*--------------------------------------------------------------------------------------------------------------------*/

const localDevices = reactive(Object.fromEntries(nyxStore.categoryDefs.map((categoryDef) => [categoryDef.value, props.modelValue?.[categoryDef.value]])));

/*--------------------------------------------------------------------------------------------------------------------*/
/* FUNCTIONS                                                                                                          */
/*--------------------------------------------------------------------------------------------------------------------*/

function setDevice(category, device)
{
    localDevices[category] = device;

    emit('update:modelValue', {...localDevices});
}

/*--------------------------------------------------------------------------------------------------------------------*/
/* WATCHERS                                                                                                           */
/*--------------------------------------------------------------------------------------------------------------------*/

watch(() => props.modelValue, (modelValue) => {

    for(const def of nyxStore.categoryDefs)
    {
        localDevices[def.value] = modelValue?.[def.value];
    }

}, {deep: false});

/*--------------------------------------------------------------------------------------------------------------------*/
</script>

<template>

    <!-- *********************************************************************************************************** -->

    <div class="card">
        <div class="card-header d-block">
            Devices
        </div>
        <div class="card-body">

            <div class="alert theme-warning mb-1" v-if="!nyxStore.isConnected">
                <i class="bi bi-exclamation-triangle"></i> Not connected!
            </div>

            <div class="row">
                <div class="md:col-6" v-for="([a, b], idx) in [[0, 8], [8, 64]]" :key="idx">

                    <!-- ******************************************************************************************* -->

                    <table class="table table-sm table-striped mb-0">

                        <!-- *************************************************************************************** -->

                        <thead>
                            <tr>
                                <th class="text-center" style="width: 200px;">
                                    Category
                                </th>
                                <th class="text-center" style="width: auto;">
                                    Device
                                </th>
                            </tr>
                        </thead>

                        <!-- *************************************************************************************** -->

                        <tbody>
                            <tr v-for="categoryDef in nyxStore.categoryDefs.slice(a, b)" :key="categoryDef.value">
                                <td class="text-center">
                                    {{ categoryDef.label }}
                                </td>
                                <td class="text-center">

                                    <combobox
                                        :options="nyxStore.deviceDefs"
                                        :allow-custom="true"
                                        :model-value="localDevices[categoryDef.value]"
                                        @update:model-value="(value) => setDevice(categoryDef.value, value)"

                                        v-if="nyxStore.isConnected"
                                    />

                                    <input class="form-control form-control-sm" type="text" :value="localDevices[categoryDef.value]" :readonly="true" v-else />

                                </td>
                            </tr>
                        </tbody>

                        <!-- *************************************************************************************** -->

                    </table>

                    <!-- ******************************************************************************************* -->

                </div>
            </div>

        </div>
    </div>

    <!-- *********************************************************************************************************** -->

</template>
