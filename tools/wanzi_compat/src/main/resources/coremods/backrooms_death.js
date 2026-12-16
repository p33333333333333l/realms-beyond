function initializeCoreMod() {
    return {backroomsDeath: {
        target: {type: 'CLASS', name: 'net.galaxihd.extractrooms.EventHandlers'},
        transformer: function(node) {
            for (var i = 0; i < node.methods.size(); i++) {
                var method = node.methods.get(i);
                if (method.name !== 'onPlayerDeath' ||
                    method.desc !== '(Lnet/neoforged/neoforge/event/entity/living/LivingDeathEvent;)V') continue;
                var annotations = method.visibleAnnotations;
                if (!annotations || annotations.size() !== 1) break;
                var sub = annotations.get(0);
                if (sub.desc !== 'Lnet/neoforged/bus/api/SubscribeEvent;' || !sub.values ||
                    sub.values.size() !== 2 || sub.values.get(0) !== 'priority') break;
                var priority = sub.values.get(1);
                if (priority[0] !== 'Lnet/neoforged/bus/api/EventPriority;' || priority[1] !== 'HIGHEST') break;
                // Let PlayerRevive cancel a downing at HIGHEST before Extractrooms ends the run.
                priority[1] = 'HIGH';
                return node;
            }
            throw new Error('Unexpected Extractrooms onPlayerDeath subscription');
        }
    }};
}
