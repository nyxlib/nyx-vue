/*--------------------------------------------------------------------------------------------------------------------*/

import {createPinia} from 'pinia';

/*--------------------------------------------------------------------------------------------------------------------*/

import * as floatingUI from '@floating-ui/dom';
import * as bootstrap from 'bootstrap';
import draggable from 'vuedraggable';
import chartJS from 'chart.js/auto';
import * as echarts from 'echarts';
import * as uuid from 'uuid';

/*--------------------------------------------------------------------------------------------------------------------*/

import * as dateFns from 'date-fns';
import * as tz from '@date-fns/tz';

/*--------------------------------------------------------------------------------------------------------------------*/

import * as d3 from 'd3';
import * as d3Zoom from 'd3-zoom';
import * as d3Selection from 'd3-selection';
import * as d3GeoProjection from 'd3-geo-projection';

/*--------------------------------------------------------------------------------------------------------------------*/

import mqttPlugin from './plugins/mqtt';
import nssPlugin from './plugins/nss';
import nyxPlugin from './plugins/nyx';

import useNyxStore from './stores/nyx';

import Splitter from './components/ui/container/Splitter.vue';
import NavTabs from './components/ui/container/NavTabs.vue';
import TabPane from './components/ui/container/TabPane.vue';

import Combobox from './components/ui/form/Combobox.vue';
import InputRange from './components/ui/form/InputRange.vue';
import Sexagesimal from './components/ui/form/Sexagesimal.vue';
import Gauge from './components/ui/form/Gauge.vue';
import DateTime from './components/ui/form/DateTime.vue';

import NyxInput from './components/ui/form/NyxInput.vue';

import NyxTopology from './components/NyxTopology.vue';
import NyxVariables from './components/NyxVariables.vue';
import NyxDashboard from './components/NyxDashboard.vue';
import NyxDevices from './components/NyxDevices.vue';

import NyxGroup from './components/dashboard/NyxGroup.vue';

/*--------------------------------------------------------------------------------------------------------------------*/

import 'chartjs-adapter-date-fns';

import 'echarts-gl';

/*--------------------------------------------------------------------------------------------------------------------*/

const setup = (app, pinia = null) => {

    /*----------------------------------------------------------------------------------------------------------------*/

    window.__NYX_FLOATING_UI__ = /* NOSONAR */ floatingUI;
    window.__NYX_BOOTSTRAP__ = /* NOSONAR */ bootstrap;
    window.__NYX_DRAGGABLE__ = /* NOSONAR */ draggable;
    window.__NYX_CHARTJS__ = /* NOSONAR */ chartJS;
    window.__NYX_ECHARTS__ = /* NOSONAR */ echarts;
    window.__NYX_UUID__ = /* NOSONAR */ uuid;

    /*----------------------------------------------------------------------------------------------------------------*/

    window.__NYX_DATE_FNS__ = /* NOSONAR */ dateFns;
    window.__NYX_TZ__       = /* NOSONAR */ tz     ;

    /*----------------------------------------------------------------------------------------------------------------*/

    window.__NYX_D3__                = /* NOSONAR */ d3             ;
    window.__NYX_D3_ZOOM__           = /* NOSONAR */ d3Zoom         ;
    window.__NYX_D3_SELECTION__      = /* NOSONAR */ d3Selection    ;
    window.__NYX_D3_GEO_PROJECTION__ = /* NOSONAR */ d3GeoProjection;

    /*----------------------------------------------------------------------------------------------------------------*/

    if(!pinia)
    {
        app.use(createPinia());
    }

    /*----------------------------------------------------------------------------------------------------------------*/

    app.use(mqttPlugin);
    app.use(nssPlugin);
    app.use(nyxPlugin);

    /*----------------------------------------------------------------------------------------------------------------*/

    app.component('Splitter', Splitter);
    app.component('NavTabs', NavTabs);
    app.component('TabPane', TabPane);

    app.component('Combobox', Combobox);
    app.component('InputRange', InputRange);
    app.component('Sexagesimal', Sexagesimal);
    app.component('Gauge', Gauge);
    app.component('DateTime', DateTime);

    app.component('NyxInput', NyxInput);

    /*----------------------------------------------------------------------------------------------------------------*/

    app.component('NyxTopology', NyxTopology);
    app.component('NyxVariables', NyxVariables);
    app.component('NyxDashboard', NyxDashboard);
    app.component('NyxDevices', NyxDevices);

    /*----------------------------------------------------------------------------------------------------------------*/
};

/*--------------------------------------------------------------------------------------------------------------------*/

export {
    setup,
    /* NOSONAR */ useNyxStore,
    /* NOSONAR */ NyxGroup,
};

/*--------------------------------------------------------------------------------------------------------------------*/
