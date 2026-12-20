package wanzi.compat;

import net.minecraft.ChatFormatting;
import net.minecraft.advancements.AdvancementNode;
import net.minecraft.advancements.AdvancementTree;
import net.minecraft.network.chat.Component;
import net.minecraft.network.chat.HoverEvent;
import net.minecraft.network.chat.Style;
import net.minecraft.network.chat.contents.TranslatableContents;

// Called only by the client script. Never run a command or parse player chat.
public final class AdvancementLinks {
    // The link lives exactly as long as the local chat line. A server-supplied
    // hover event with identical text is not a link.
    private static final class Link extends HoverEvent {
        final String key;
        final Component tooltip;

        Link(String key, Component tooltip) {
            super(Action.SHOW_TEXT, tooltip.copy().append(Component.literal("\n点击查看进度").withStyle(ChatFormatting.YELLOW)));
            this.key = key;
            this.tooltip = tooltip;
        }
    }

    public static Component link(Component message) {
        if (message.getStyle().getClickEvent() != null
                || !(message.getContents() instanceof TranslatableContents announcement)
                || !announcement.getKey().matches("chat\\.type\\.advancement\\.(task|goal|challenge)")
                || announcement.getArgs().length != 2
                || !(announcement.getArgs()[1] instanceof Component name)
                || !(name.getContents() instanceof TranslatableContents brackets)
                || !brackets.getKey().equals("chat.square_brackets") || brackets.getArgs().length != 1
                || !(brackets.getArgs()[0] instanceof Component title)) return message;
        var hover = title.getStyle().getHoverEvent();
        if (hover == null || name.getStyle().getClickEvent() != null || title.getStyle().getClickEvent() != null) return message;
        var text = hover.getValue(HoverEvent.Action.SHOW_TEXT);
        if (text == null) return message;
        var hint = new Link(announcement.getKey(), text);
        var label = title.copy().setStyle(title.getStyle().withHoverEvent(hint));
        var button = Component.translatable(brackets.getKey(), label)
                .setStyle(name.getStyle().withHoverEvent(hint).withUnderlined(true));
        var result = Component.translatable(announcement.getKey(), announcement.getArgs()[0], button)
                .setStyle(message.getStyle());
        result.getSiblings().addAll(message.getSiblings());
        return result;
    }

    public static Component details(Style style) {
        return style != null && style.getClickEvent() == null && style.getHoverEvent() instanceof Link link
                ? link.tooltip : null;
    }

    // The announcement can arrive before the unlock packet. Resolve against the
    // current player's tree at click time, not the sender's progress or a cached ID.
    public static AdvancementNode find(Style style, AdvancementTree tree) {
        if (!(style.getHoverEvent() instanceof Link target)) return null;
        String text = target.tooltip.getString();
        AdvancementNode match = null;
        for (var node : tree.nodes()) {
            var display = node.advancement().display().orElse(null);
            if (display != null && target.key.equals("chat.type.advancement." + display.getType().getSerializedName())
                    && text.equals(display.getTitle().getString() + "\n" + display.getDescription().getString())) {
                if (match != null) return null;
                match = node;
            }
        }
        return match;
    }
}
