(function () {
    "use strict";
    angular.module("services")
        .factory("Settings", Settings);

    Settings.$inject = [
        'Restangular',
        '$q'
    ];

    function Settings(Restangular, $q) {
        let settings;
        let pendingSettings;
        return {
            getSettings: getSettings,
            saveGroupEditing: saveGroupEditing,
            isGroupFavoriteEditingEnabled: () => !!settings && settings.groupFavoriteEditingEnabled === true,
            isGroupProfileTextEditingEnabled: () => !!settings && settings.groupProfileTextEditingEnabled === true
        };

        function getSettings(refresh = false) {
            if (settings && !refresh)
                return $q.when(settings);

            if (!pendingSettings) {
                pendingSettings = Restangular.one('settings').get()
                    .then(data => {
                        settings = data;
                        return settings;
                    })
                    .finally(() => {
                        pendingSettings = undefined;
                    });
            }

            return pendingSettings;
        }

        function saveGroupEditing(groupEditing) {
            const data = {
                groupFavoriteEditingEnabled: groupEditing.groupFavoriteEditingEnabled,
                groupProfileTextEditingEnabled: groupEditing.groupProfileTextEditingEnabled
            };

            return Restangular.one('general-setting', 'group-editing')
                .customPOST({data: JSON.stringify(data)})
                .then(result => {
                    if (settings) {
                        angular.extend(settings, result.data);
                    }
                    return result.data;
                });
        }
    }
})();
