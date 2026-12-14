/**
 * Settings.js
 *
 * @description :: TODO: You might write a short summary of how this model works and what it represents here.
 * @docs        :: http://sailsjs.org/documentation/concepts/models-and-orm/models
 */

const GROUP_EDITING_SETTING = 'group-editing';

module.exports = {
    attributes: {},
    GROUP_EDITING_SETTING,
    async getSettings() {
        const groupEditingSetting = await GeneralSetting.getSetting(GROUP_EDITING_SETTING);
        const groupEditing = (groupEditingSetting && groupEditingSetting.data) || {};

        return {
            registerEnabled: sails.config.scientilla.registerEnabled,
            institute: sails.config.scientilla.institute,
            groupFavoriteEditingEnabled: groupEditing.groupFavoriteEditingEnabled !== false,
            groupProfileTextEditingEnabled: groupEditing.groupProfileTextEditingEnabled !== false
        };
    }
};

