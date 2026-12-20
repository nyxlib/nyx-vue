/*--------------------------------------------------------------------------------------------------------------------*/

import * as uuid from 'uuid';

import * as paho from 'paho-mqtt';

/*--------------------------------------------------------------------------------------------------------------------*/

import useNyxStore from '../stores/nyx';

/*--------------------------------------------------------------------------------------------------------------------*/
/* CONSTANTS                                                                                                          */
/*--------------------------------------------------------------------------------------------------------------------*/

const CONNECTING = 0;
const CONNECTED = 1;
const DISCONNECTING = 2;
const DISCONNECTED = 3;

/*--------------------------------------------------------------------------------------------------------------------*/
/* VARIABLES                                                                                                          */
/*--------------------------------------------------------------------------------------------------------------------*/

let _url = null;
let _client = null;
let _connectionCallbacks = new Set();
let _messageCallbacks = new Set();
let _connected = false;

/*--------------------------------------------------------------------------------------------------------------------*/
/* FUNCTIONS                                                                                                          */
/*--------------------------------------------------------------------------------------------------------------------*/

const _connected_func = () => !!_url && !!_client && _connected;

/*--------------------------------------------------------------------------------------------------------------------*/

const _update_func = (endpoint, username, password) => {

    /*----------------------------------------------------------------------------------------------------------------*/

    if(_client)
    {
        try
        {
            /*--------------------------------------------------------------------------------------------------------*/

            for(const callback of _connectionCallbacks)
            {
                callback(DISCONNECTING);
            }

            /*--------------------------------------------------------------------------------------------------------*/

            _client.disconnect();

            /*--------------------------------------------------------------------------------------------------------*/
        }
        catch(/* NOSONAR */ _)
        {
            /* IGNORE */
        }
        finally
        {
            _url = null;
            _client = null;
            _connected = false;

            useNyxStore().isConnected = false;
        }
    }

    /*----------------------------------------------------------------------------------------------------------------*/

    try
    {
        /*------------------------------------------------------------------------------------------------------------*/

        for(const callback of _connectionCallbacks)
        {
            callback(CONNECTING);
        }

        /*------------------------------------------------------------------------------------------------------------*/

        // noinspection HttpUrlsUsage
        const url = new URL(endpoint.replace('http://', 'ws://').replace('https://', 'wss://'));

        /*------------------------------------------------------------------------------------------------------------*/

        _url = url.toString();

        const client = new paho.Client(
            url.hostname,
            Number.parseInt(url.port || (url.protocol === 'wss:' ? '443' : '80')),
            url.pathname,
            uuid.v4()
        );

        _client = client;

        /*------------------------------------------------------------------------------------------------------------*/

        client.onConnected = () => {

            if(_client !== client)
            {
                try {
                    client.disconnect();
                }
                catch(/* NOSONAR */ _) {
                    /* IGNORE */
                }

                return;
            }

            _connected = true;

            useNyxStore().isConnected = true;

            for(const callback of _connectionCallbacks)
            {
                callback(CONNECTED);
            }
        };

        /*------------------------------------------------------------------------------------------------------------*/

        client.onConnectionLost = () => {

            if(_client !== client)
            {
                //try {
                //    client.disconnect();
                //}
                //catch(/* NOSONAR */ _) {
                //    /* IGNORE */
                //}

                return;
            }

            _connected = false;

            useNyxStore().isConnected = false;

            for(const callback of _connectionCallbacks)
            {
                callback(DISCONNECTED);
            }
        };

        /*------------------------------------------------------------------------------------------------------------*/

        client.onMessageArrived = (message) => {

            if(_client !== client)
            {
                return;
            }

            for(const callback of _messageCallbacks)
            {
                callback(
                    message.topic,
                    message.payloadString
                );
            }
        };

        /*------------------------------------------------------------------------------------------------------------*/

        client.connect({
            useSSL: url.protocol === 'wss:',
            userName: username || '',
            password: password || '',
            reconnect: true,
            onFailure: () => {

                if(_client !== client)
                {
                    return;
                }

                _url = null;
                _client = null;
                _connected = false;

                useNyxStore().isConnected = false;
            }
        });

        /*------------------------------------------------------------------------------------------------------------*/
    }
    catch(/* NOSONAR */ _)
    {
        _url = null;
        _client = null;
        _connected = false;

        useNyxStore().isConnected = false;
    }

    /*----------------------------------------------------------------------------------------------------------------*/
};

/*--------------------------------------------------------------------------------------------------------------------*/

const _check_func = (endpoint, username, password) => new Promise((resolve, reject) => {

    /*----------------------------------------------------------------------------------------------------------------*/

    try
    {
        /*------------------------------------------------------------------------------------------------------------*/

        // noinspection HttpUrlsUsage
        const url = new URL(endpoint.replace('http://', 'ws://').replace('https://', 'wss://'));

        /*------------------------------------------------------------------------------------------------------------*/

        const client = new paho.Client(
            url.hostname,
            Number.parseInt(url.port || (url.protocol === 'wss:' ? '443' : '80')),
            url.pathname,
            uuid.v4()
        );

        /*------------------------------------------------------------------------------------------------------------*/

        client.connect({
            useSSL: url.protocol === 'wss:',
            userName: username || '',
            password: password || '',
            reconnect: false,
            timeout: 5,
            onSuccess: () => {

                try {
                    client.disconnect();
                }
                catch(/* NOSONAR */ _) {
                    /* IGNORE */
                }

                resolve('Successfully connected :-)');
            },
            onFailure: () => {

                try {
                    client.disconnect();
                }
                catch(/* NOSONAR */ _) {
                    /* IGNORE */
                }

                reject(new Error('Connection error'));
            },
        });

        /*------------------------------------------------------------------------------------------------------------*/
    }
    catch(e)
    {
        reject(new Error(e.message || `${e}`));
    }

    /*----------------------------------------------------------------------------------------------------------------*/
});

/*--------------------------------------------------------------------------------------------------------------------*/

const _addConnectionCallback_func = (callback) => {

    if(typeof callback === 'function')
    {
        _connectionCallbacks.add(callback);
    }
};

/*--------------------------------------------------------------------------------------------------------------------*/

const _addMessageCallback_func = (callback) => {

    if(typeof callback === 'function')
    {
        _messageCallbacks.add(callback);
    }
};

/*--------------------------------------------------------------------------------------------------------------------*/

const _removeConnectionCallback_func = (callback) => {

    if(typeof callback === 'function')
    {
        _connectionCallbacks.delete(callback);
    }
};

/*--------------------------------------------------------------------------------------------------------------------*/

const _removeMessageCallback_func = (callback) => {

    if(typeof callback === 'function')
    {
        _messageCallbacks.delete(callback);
    }
};

/*--------------------------------------------------------------------------------------------------------------------*/

const _clearConnectionCallback_func = () => {

    _connectionCallbacks.clear();
};

/*--------------------------------------------------------------------------------------------------------------------*/

const _clearMessageCallback_func = () => {

    _messageCallbacks.clear();
};

/*--------------------------------------------------------------------------------------------------------------------*/

const _subscribe_func = (topic) => {

    if(_client)
    {
        _client.subscribe(topic, {
            timeout: 5000,
            onFailure: (x, y, errorMessage) => {

                console.log(`Error subscribing to topic \`${topic}\`: ${errorMessage}`);
            },
        });
    }
};

/*--------------------------------------------------------------------------------------------------------------------*/

const _unsubscribe_func = (topic) => {

    if(_client)
    {
        _client.unsubscribe(topic, {
            timeout: 5000,
            onFailure: (x, y, errorMessage) => {

                console.log(`Error unsubscribing to topic \`${topic}\`: ${errorMessage}`);
            },
        });
    }
};

/*--------------------------------------------------------------------------------------------------------------------*/

const _emit_func = (topic, payload) => {

    if(_connected_func())
    {
		const message = new paho.Message(payload);

		message.topic    = topic;
		message.qos      = 0x002;
		message.retained = false;

		_client.send(message);
    }
};

/*--------------------------------------------------------------------------------------------------------------------*/

export default {

    install(app)
    {
        app.provide('mqtt', {
            CONNECTING              : CONNECTING                    ,
            CONNECTED               : CONNECTED                     ,
            DISCONNECTING           : DISCONNECTING                 ,
            DISCONNECTED            : DISCONNECTED                  ,
            connected               : _connected_func               ,
            update                  : _update_func                  ,
            check                   : _check_func                   ,
            addConnectionCallback   : _addConnectionCallback_func   ,
            addMessageCallback      : _addMessageCallback_func      ,
            removeConnectionCallback: _removeConnectionCallback_func,
            removeMessageCallback   : _removeMessageCallback_func   ,
            clearConnectionCallback : _clearConnectionCallback_func ,
            clearMessageCallback    : _clearMessageCallback_func    ,
            subscribe               : _subscribe_func               ,
            unsubscribe             : _unsubscribe_func             ,
            emit                    : _emit_func                    ,
        });
    }
};

/*--------------------------------------------------------------------------------------------------------------------*/
