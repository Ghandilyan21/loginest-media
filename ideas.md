# Episode ideas (take from the top)

1. **PIN code shake** (iOS lock screen wrong passcode): dots row shakes left-right on wrong PIN.
   Code: AnimationController + sin wave in Transform.translate, decaying amplitude. Tip: add HapticFeedback.heavyImpact().
2. **Card flip** (bank card front/back, Revolut-style): Transform with Matrix4.identity()..setEntry(3, 2, 0.001)..rotateY(angle).
   Trap: without setEntry(3,2,...) there is no perspective; swap front/back when angle passes pi/2.
3. **Skeleton shimmer** (LinkedIn/Facebook loading): ShaderMask + LinearGradient whose stops slide with a controller.
   Tip: blendMode: BlendMode.srcATop so only the grey shapes shine.
4. **Swipe to reply** (WhatsApp message): horizontal drag reveals a reply icon, snaps back on release.
   Tip: fire HapticFeedback once when the threshold is crossed, not every frame.
5. **Success checkmark draw** (Apple Pay done): CustomPainter + PathMetric.extractPath(0, length * t).
6. **Activity rings** (Apple Watch): CustomPainter drawArc with StrokeCap.round, three rings animating to values.
   Trap: a ring past 100% needs a second lap drawn on top.
7. **Hero poster to details** (Netflix-style): Hero widget with the same tag. Tip: flightShuttleBuilder to fix text overflow mid-flight.
8. **Bottom sheet that snaps** (Google Maps): DraggableScrollableSheet with snap: true and snapSizes.
9. **Add to cart fly-in** (food delivery apps): Overlay entry animating a product image to the cart icon,
   then the cart badge bounces. Tip: get positions with RenderBox.localToGlobal.
10. **Story ring spin** (Instagram-style gradient ring while loading): SweepGradient rotated by a controller via GradientRotation.
11. **Pull to refresh with custom indicator**: RefreshIndicator vs CupertinoSliverRefreshControl; custom builder showing a progress arc.
12. **Expanding mini player** (Spotify/YouTube): DraggableScrollableSheet or AnimatedContainer between mini and full player,
    Tip: lerp values with the sheet extent so artwork grows smoothly.
13. **Deleted message dissolves into particles** (Telegram "Thanos snap", hard mode): split into a grid of small squares
    that fly and fade; CustomPainter with a particle list.
14. **Typing text effect** (ChatGPT-style streaming answer): Timer/Stream revealing characters + blinking cursor.
    Trap: setState per character rebuilds the whole page — isolate it in its own widget.
15. **Rolling counter digits** (likes / price ticker): AnimatedSwitcher with a SlideTransition in transitionBuilder.
    Trap: without `key: ValueKey(value)` on the child, AnimatedSwitcher sees the same widget and never animates.
16. **Parallax collapsing header** (travel/listing apps): SliverAppBar(expandedHeight, stretch: true) + FlexibleSpaceBar(collapseMode: CollapseMode.parallax).
    Trap: stretch does nothing without BouncingScrollPhysics on Android.
17. **Stretchy onboarding dots** (onboarding pager): dot width driven by PageController.page in an AnimatedBuilder.
    Trap: onPageChanged only fires at the end, so the dots jump; read controller.page for smooth motion.
18. **Sliding tab pill** (Google-style tabs): TabBar indicator: BoxDecoration(borderRadius) with indicatorSize: TabBarIndicatorSize.tab.
    Tip: dividerColor: Colors.transparent removes the M3 underline.
19. **Swipe to delete with undo** (Gmail inbox): Dismissible with background + SnackBar(action: SnackBarAction('Undo')).
    Trap: not removing the item in onDismissed throws "A dismissed Dismissible widget is still part of the tree"; keys must be unique (ValueKey(item.id)), not the index.
20. **Read receipt ticks** (messenger double tick turning blue): TweenAnimationBuilder<Color?> with ColorTween between grey and blue.
    Trap: TweenAnimationBuilder only animates when `tween.end` changes, so a const tween never animates.
21. **iOS-style long-press preview with blur**: CupertinoContextMenu(actions: [...], child: ...) gives the blurred lift for free.
    Tip: BackdropFilter(ImageFilter.blur) needs a ClipRect, or it blurs the whole screen.
22. **Like button burst** (social apps): ScaleTransition with Curves.elasticOut + a CustomPainter ring that grows and fades.
    Tip: drive both from one AnimationController with Interval curves instead of two controllers.
23. **Expanding search bar** (app bars): AnimatedContainer width + autofocus TextField after the animation (onEnd).
    Trap: focusing before the animation ends makes the keyboard jump the layout mid-animation.
