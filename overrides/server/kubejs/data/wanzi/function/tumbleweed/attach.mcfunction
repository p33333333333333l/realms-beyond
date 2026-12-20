# Attach to this exact rig, even when two tumbleweeds cross. Animated Java
# moves and removes all passengers with the root, including this one.
summon minecraft:interaction ~ ~ ~ {width:1.0f,height:1.0f,Tags:["wanzi.new_hitbox","wanzi.tumbleweed","aj.tumbleweed.entity"]}
ride @e[type=minecraft:interaction,tag=wanzi.new_hitbox,distance=..0.01,limit=1] mount @s
execute on passengers if entity @s[tag=wanzi.new_hitbox] on vehicle run tag @s add wanzi.has_hitbox
execute on passengers run tag @s remove wanzi.new_hitbox
kill @e[type=minecraft:interaction,tag=wanzi.new_hitbox,distance=..0.01]
