# The interaction records attacks separately from right clicks.
execute on attacker if entity @s[type=minecraft:player,gamemode=!spectator] run advancement grant @s only wanzi:discovery/tumbleweed
particle minecraft:block{block_state:"minecraft:dead_bush"} ~ ~0.35 ~ 0.25 0.2 0.25 0.08 20
playsound minecraft:block.grass.break block @a[distance=..16] ~ ~ ~ 0.9 0.8
loot spawn ~ ~0.35 ~ loot wanzi:tumbleweed
execute on vehicle run function animated_java:tumbleweed/remove/this
