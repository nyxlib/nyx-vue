<script setup>
/*--------------------------------------------------------------------------------------------------------------------*/

import {ref, computed} from 'vue';

/*--------------------------------------------------------------------------------------------------------------------*/

import useNyxStore from '../stores/nyx';

import NavTabs from './ui/container/NavTabs.vue';
import TabPane from './ui/container/TabPane.vue';

/*--------------------------------------------------------------------------------------------------------------------*/
/* VARIABLES                                                                                                          */
/*--------------------------------------------------------------------------------------------------------------------*/

const nyxStore = useNyxStore();

/*--------------------------------------------------------------------------------------------------------------------*/

const variableFilter = ref('');

const blobFilter = ref('');

const streamFilter = ref('');

/*--------------------------------------------------------------------------------------------------------------------*/
/* COMPUTED                                                                                                           */
/*--------------------------------------------------------------------------------------------------------------------*/

const filteredVariables = computed(() => {

    const f = variableFilter.value.toLowerCase();

    return f ? Object.fromEntries(Object.entries(nyxStore.variables)
        .sort(([name1], [name2]) => name1.localeCompare(name2))
        .filter(([name]) => name.toLowerCase().includes(f)
    )) : nyxStore.variables;
});

/*--------------------------------------------------------------------------------------------------------------------*/

const filteredBLOBs = computed(() => {

    const f = blobFilter.value.toLowerCase();

    return f ? Object.fromEntries(Object.entries(nyxStore.blobs)
        .sort(([name1], [name2]) => name1.localeCompare(name2))
        .filter(([name]) => name.toLowerCase().includes(f)
    )) : nyxStore.blobs;
});

/*--------------------------------------------------------------------------------------------------------------------*/

const filteredStreams = computed(() => {

    const f = streamFilter.value.toLowerCase();

    return f ? Object.fromEntries(Object.entries(nyxStore.streams)
        .sort(([name1], [name2]) => name1.localeCompare(name2))
        .filter(([name]) => name.toLowerCase().includes(f)
    )) : nyxStore.streams;
});

/*--------------------------------------------------------------------------------------------------------------------*/
</script>

<template>

    <!-- *********************************************************************************************************** -->

    <div class="card">
        <div class="card-header d-block">
            <i class="bi bi-braces"></i>
            Variables
        </div>
        <div class="card-body">

            <nav-tabs>

                <tab-pane title="Variables">

                    <!-- ******************************************************************************************* -->
                    <!-- VARIABLES                                                                                   -->
                    <!-- ******************************************************************************************* -->

                    <label class="form-control form-adorn mb-3">
                        <div class="form-adorn-icon">
                            <i class="bi bi-funnel"></i>
                        </div>
                        <input class="form-ghost" type="search" placeholder="Filter..." v-model="variableFilter">
                    </label>

                    <!-- ******************************************************************************************* -->

                    <div class="table-responsive">
                        <table class="table table-sm table-striped mb-0">
                            <thead>
                                <tr>
                                    <th style="width: 66.66%;">Variable</th>
                                    <th style="width: 33.33%;">Value</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="(value, name) in filteredVariables" :key="name">
                                    <td class="user-select-all"><i>{{ name }}</i></td>
                                    <td class="user-select-all">{{ value['$'] }}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <!-- ******************************************************************************************* -->

                </tab-pane>

                <tab-pane title="BLOBs">

                    <!-- ******************************************************************************************* -->
                    <!-- BLOBS                                                                                       -->
                    <!-- ******************************************************************************************* -->

                    <label class="form-control form-adorn mb-3">
                        <div class="form-adorn-icon">
                            <i class="bi bi-funnel"></i>
                        </div>
                        <input class="form-ghost" type="search" placeholder="Filter..." v-model="blobFilter">
                    </label>

                    <!-- ******************************************************************************************* -->

                    <div class="table-responsive">
                        <table class="table table-sm table-striped mb-0">
                            <thead>
                                <tr>
                                    <th style="width: 66.66%;">BLOB</th>
                                    <th style="width: 33.33%;">Value</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="name in Object.keys(filteredBLOBs)" :key="name">
                                    <td class="user-select-all"><i>{{ name }}</i></td>
                                    <td class="user-select-all">...</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <!-- ******************************************************************************************* -->

                </tab-pane>

                <tab-pane title="Streams">

                    <!-- ******************************************************************************************* -->
                    <!-- STREAMS                                                                                     -->
                    <!-- ******************************************************************************************* -->

                    <label class="form-control form-adorn mb-3">
                        <div class="form-adorn-icon">
                            <i class="bi bi-funnel"></i>
                        </div>
                        <input class="form-ghost" type="search" placeholder="Filter..." v-model="streamFilter">
                    </label>

                    <!-- ******************************************************************************************* -->

                    <div class="table-responsive">
                        <table class="table table-sm table-striped mb-0">
                            <thead>
                                <tr>
                                    <th style="width: 33.33%;">Stream</th>
                                    <th style="width: 66.66%;">URL</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="(value, name) in filteredStreams" :key="name">
                                    <td class="user-select-all"><i>{{ name }}</i></td>
                                    <td class="user-select-all">{{ value['$'] }}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <!-- ******************************************************************************************* -->

                </tab-pane>

            </nav-tabs>

        </div>
    </div>

    <!-- *********************************************************************************************************** -->

</template>
