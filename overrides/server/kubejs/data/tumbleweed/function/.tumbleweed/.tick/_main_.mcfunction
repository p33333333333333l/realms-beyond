# Tumbleweeds 1.1.0: replace the timer, not the movement or removal bookkeeping.
execute if block ~ ~ ~ #tumbleweed:kill run return run function animated_java:tumbleweed/remove/this
execute if score @s TWEED.tumbleweed.TTL matches ..0 on passengers if entity @s[tag=wanzi.tumbleweed] run kill @s
function tumbleweed:.tumbleweed/.tick/.death/_main_

execute if entity @s[tag=!TWEED.dead,tag=!wanzi.has_hitbox] run function wanzi:tumbleweed/attach
execute on passengers if entity @s[tag=wanzi.tumbleweed] if data entity @s attack run return run function wanzi:tumbleweed/break
function tumbleweed:.tumbleweed/.tick/.movement/_main_
