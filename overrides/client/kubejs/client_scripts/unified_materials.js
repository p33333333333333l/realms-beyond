// Keep one-way conversions usable without advertising their inputs as production routes.
RecipeViewerEvents.removeEntries('item', event => {
    event.remove('create:wheat_flour')
    event.remove('create:dough')
    event.remove('turnkey_factory:copper_nugget')
})
RecipeViewerEvents.removeRecipes(event => {
    event.remove([
        'wanzi:unify/copper_nugget_manual_only', 'wanzi:unify/dough_manual_only', 'wanzi:unify/flour_manual_only'
    ])
})
