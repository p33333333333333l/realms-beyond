// Extractrooms applies global loot modifiers after rolling its own whitelist.
NativeEvents.onEvent('net.galaxihd.extractrooms.api.ExtractroomsEvents$ChestFillEvent', event => {
    const allowed = Ingredient.of('#wanzi:backrooms_rewards')
    event.getLootStacks().removeIf(stack => !allowed.test(stack) || stack.isEnchanted())
})
