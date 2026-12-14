/* global GeneralSetting, Settings */

let pendingGroupEditingWrite = Promise.resolve();

module.exports = {
    getByName: async function (req, res) {
        const name = req.params.name;
        const result = await GeneralSetting.getSetting(name);
        res.halt(Promise.resolve(result));
    },
    saveByName: async function (req, res) {
        const name = req.params.name;
        if (name === Settings.GROUP_EDITING_SETTING) {
            return res.halt(saveGroupEditing(req.body.data));
        }

        const data = JSON.parse(req.body.data);
        const result = await GeneralSetting.setSetting(name, data);

        switch (name) {
            case 'cid-associations':
                await handleCIDAssociations(data);
            case 'role-associations':
                await SqlService.refreshMaterializedView('person');
            default:
                break;
        }

        res.halt(Promise.resolve(result));
    },
};

async function saveGroupEditing(rawData) {
    const data = JSON.parse(rawData);
    if (!data || typeof data.groupFavoriteEditingEnabled !== 'boolean' ||
        typeof data.groupProfileTextEditingEnabled !== 'boolean') {
        throw new Error('Both group editing settings must be booleans.');
    }

    const write = pendingGroupEditingWrite.then(() =>
        GeneralSetting.setSetting(Settings.GROUP_EDITING_SETTING, {
            groupFavoriteEditingEnabled: data.groupFavoriteEditingEnabled,
            groupProfileTextEditingEnabled: data.groupProfileTextEditingEnabled
        })
    );
    pendingGroupEditingWrite = write.catch(() => {});
    return write;
}

async function handleCIDAssociations(data) {
    await data.forEach(async association => {
        const user = await User.findOne({username: association.email});
        if (user.cid !== association.cid) {
            await User.update({id: user.id}, {cid: association.cid});
        }
    });
}
