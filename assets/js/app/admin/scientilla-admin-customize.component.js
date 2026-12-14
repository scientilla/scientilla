(function () {
    'use strict';

    angular.module('admin')
        .component('scientillaAdminCustomize', {
            templateUrl: 'partials/scientilla-admin-customize.html',
            controller: controller,
            controllerAs: 'vm',
            bindings: {}
        });

    controller.$inject = [
        'Settings',
        'CustomizeService',
        'EventsService',
        'Notification',
        '$timeout',
        '$window'
    ];

    function controller(Settings, CustomizeService, EventsService, Notification, $timeout, $window) {
        const vm = this;

        vm.save = save;
        vm.reset = reset;
        vm.saveGroupEditing = saveGroupEditing;

        vm.colorPickerOptions = {
            format: 'hex',
            pos: 'top left'
        };

        vm.$onInit = function () {
            Settings.getSettings().then(settings => {
                vm.groupEditing = {
                    groupFavoriteEditingEnabled: settings.groupFavoriteEditingEnabled,
                    groupProfileTextEditingEnabled: settings.groupProfileTextEditingEnabled
                };
            }).catch(() => {
                vm.groupEditingError = 'Could not load group editing settings.';
            });

            CustomizeService.getCustomizations().then(customizations => {
                vm.customizations = customizations;
            });

            EventsService.subscribe(vm, EventsService.CUSTOMIZATIONS_CHANGED, function (event, customizations) {
                vm.customizations = customizations;
            });
        };

        function saveGroupEditing() {
            if (!vm.groupEditing || vm.groupEditingSaving)
                return;

            vm.groupEditingSaving = true;
            vm.groupEditingError = '';
            vm.groupEditingStatus = '';

            return Settings.saveGroupEditing(vm.groupEditing).then(() => {
                vm.groupEditingStatus = 'Group editing settings saved.';
            }).catch(() => {
                vm.groupEditingError = 'Could not save group editing settings. Try again.';
            }).finally(() => {
                vm.groupEditingSaving = false;
            });
        }

        function save() {
            CustomizeService.setCustomizations(vm.customizations).then(result => {
                EventsService.publish(EventsService.CUSTOMIZATIONS_CHANGED, result.customizations);

                if (result.type === 'success') {
                    Notification.success(result.message);
                    $timeout(function() {
                        $window.location.reload();
                    }, 1000);
                } else {
                    Notification.warning(result.message);
                }
            });
        }

        function reset() {
            CustomizeService.resetCustomizations().then(result => {
                EventsService.publish(EventsService.CUSTOMIZATIONS_CHANGED, result.customizations);

                if (result.type === 'success') {
                    Notification.success(result.message);
                    $timeout(function() {
                        $window.location.reload();
                    }, 1000);
                } else {
                    Notification.warning(result.message);
                }
            });
        }
    }

})();
