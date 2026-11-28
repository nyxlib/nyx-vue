<script setup>
/*--------------------------------------------------------------------------------------------------------------------*/

import {ref, onMounted, onBeforeUnmount} from 'vue';

import {Popover} from 'bootstrap';

import {marked} from 'marked';

/*--------------------------------------------------------------------------------------------------------------------*/
/* CONSTANTS                                                                                                          */
/*--------------------------------------------------------------------------------------------------------------------*/

const COLORS = {
    'Idle': 'secondary',
    'Ok': 'success',
    'Busy': 'warning',
    'Alert': 'danger',
};

/*--------------------------------------------------------------------------------------------------------------------*/
/* VARIABLES                                                                                                          */
/*--------------------------------------------------------------------------------------------------------------------*/

const props = defineProps({
    defLightVector: {
        type: Object,
        default: () => {},
    },
    align: {
        type: Boolean,
        default: true,
    },
    direction: {
        type: String,
        default: 'col',
        validator: (value) => ['row', 'column'].includes(value),
    },
    showStatus: {
        type: Boolean,
        default: true,
    },
});

/*--------------------------------------------------------------------------------------------------------------------*/

const popoverRef = ref(null);

/*--------------------------------------------------------------------------------------------------------------------*/

let popoverInstance = null;

/*--------------------------------------------------------------------------------------------------------------------*/
/* INITIALIZATION                                                                                                     */
/*--------------------------------------------------------------------------------------------------------------------*/

onMounted(() => {

    if(props.defLightVector['@hints'])
    {
        popoverInstance = new Popover(popoverRef.value, {
            html: true,
            trigger: 'focus hover',
            content: marked.parse(props.defLightVector['@hints'])
        });

        popoverRef.value.style.cursor = 'pointer';
    }
});

/*--------------------------------------------------------------------------------------------------------------------*/

onBeforeUnmount(() => {

    popoverInstance?.dispose();
});

/*--------------------------------------------------------------------------------------------------------------------*/
</script>

<template>

    <!-- *********************************************************************************************************** -->

    <div class="row nyx-command">

        <!-- ******************************************************************************************************* -->

        <div class="lg:col-3" v-if="showStatus">

            <i :class="['bi', 'bi-circle-fill', `fg-${COLORS[defLightVector['@state']]}`]"></i>

            <span class="ms-1" ref="popoverRef">{{ defLightVector['@label'] || defLightVector['@name'] }}</span>

        </div>

        <!-- ******************************************************************************************************* -->

        <div :class="[align ? (showStatus ? 'lg:col-7' : 'lg:col-10') : (showStatus ? 'lg:col-9' : 'lg:col-12'), 'text-center']">

            <div v-for="defLight in defLightVector['children']" :key="`${defLight['@name']}-${defLight['@rank']}`">

                <i :class="['bi', 'bi-circle-fill', `fg-${COLORS[defLight['$']]}`]"></i>

                {{ defLight['@label'] || defLight['@name'] }}

            </div>

        </div>

        <!-- ******************************************************************************************************* -->

    </div>

    <!-- *********************************************************************************************************** -->

</template>
