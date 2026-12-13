// Keep saved Basic Weapons items, but let Fight Club own the ten shared recipes.
ServerEvents.recipes(event => {
    if (!Platform.isLoaded('fight_club')) return
    event.remove({ id: /^basicweapons:(wooden|stone|iron|golden|diamond)_(dagger|spear)$/ })
})
