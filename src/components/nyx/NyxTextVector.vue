<script>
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
</script>

<script setup>
/*--------------------------------------------------------------------------------------------------------------------*/

import {ref, inject, watch, onBeforeUnmount} from 'vue';

import {Popover} from 'bootstrap';

import {marked} from 'marked';

/*--------------------------------------------------------------------------------------------------------------------*/
/* VARIABLES                                                                                                          */
/*--------------------------------------------------------------------------------------------------------------------*/

const nyx = inject('nyx');
const mqtt = inject('mqtt');

/*--------------------------------------------------------------------------------------------------------------------*/

const props = defineProps({
    defTextVector: {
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
        validator: (value) => ['row', 'col'].includes(value),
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
/* FUNCTIONS                                                                                                          */
/*--------------------------------------------------------------------------------------------------------------------*/

const sendMessage = () => {

    const message = nyx.buildNewTextVectorMessage(props.defTextVector);

    if(message)
    {
        props.defTextVector['@state'] = 'Busy';

        mqtt.emit('nyx/cmd/json', message);
    }
};

/*--------------------------------------------------------------------------------------------------------------------*/
/* WATCHERS                                                                                                           */
/*--------------------------------------------------------------------------------------------------------------------*/

watch(() => [popoverRef.value, props.defTextVector['@hints']], ([element, hints]) => {

    /*----------------------------------------------------------------------------------------------------------------*/

    popoverInstance?.dispose();

    popoverInstance = null;

    /*----------------------------------------------------------------------------------------------------------------*/

    if(element)
    {
        element.style.cursor = hints ? 'pointer' : '';

        if(hints)
        {
            popoverInstance = new Popover(element, {
                html: true,
                trigger: 'focus hover',
                content: marked.parse(hints)
            });
        }
    }

    /*----------------------------------------------------------------------------------------------------------------*/

}, {flush: 'post'});

/*--------------------------------------------------------------------------------------------------------------------*/
/* INITIALIZATION                                                                                                     */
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

            <i :class="['bi', 'bi-circle-fill', `fg-${COLORS[defTextVector['@state']]}`]"></i>

            <span class="ms-1" ref="popoverRef">{{ defTextVector['@label'] || defTextVector['@name'] }}</span>

        </div>

        <!-- ******************************************************************************************************* -->

        <div :class="[align || direction === 'col' ? (showStatus ? 'lg:col-7' : 'lg:col-10') : (showStatus ? 'lg:col-9' : 'lg:col-12')]">

            <!-- *************************************************************************************************** -->

            <template v-for="defText in defTextVector['children']" :key="defText">

                <div class="input-group input-group-sm mb-1">

                    <span class="input-group-text" style="min-width: 200px;">
                        {{ defText['@label'] || defText['@name'] }}
                    </span>

                    <input class="form-control" type="text" :readonly="defTextVector['@perm'] === 'ro'" v-model="defText['$']" />

                </div>

            </template>

            <!-- *************************************************************************************************** -->

            <div class="pb-1" v-if="props.defTextVector['@perm'] !== 'ro' && direction === 'row'">

                <button class="btn-sm btn-solid theme-primary h-100 w-100" @click="sendMessage">
                    <i :class="['position-absolute', 'bi', 'bi-circle-fill', `fg-${COLORS[defTextVector['@state']]}`]" style="top: calc(0.25rem + 1px); left: 0.5rem;" v-if="!showStatus"></i>
                    Apply
                </button>

            </div>

            <!-- *************************************************************************************************** -->

        </div>

        <!-- ******************************************************************************************************* -->

        <div class="lg:col-2 pb-1" v-if="defTextVector['@perm'] !== 'ro' && direction === 'col'">

            <button class="btn-sm btn-solid theme-primary h-100 w-100" @click="sendMessage">
                <i :class="['position-absolute', 'bi', 'bi-circle-fill', `fg-${COLORS[defTextVector['@state']]}`]" style="top: calc(0.25rem + 1px); left: 0.5rem;" v-if="!showStatus"></i>
                Apply
            </button>

        </div>

        <!-- ******************************************************************************************************* -->

    </div>

    <!-- *********************************************************************************************************** -->

</template>
