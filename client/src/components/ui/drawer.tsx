import * as React from 'react';
import { Drawer as DrawerPrimitive } from 'vaul';
import { cn } from '@/lib/utils';

function UiDrawer({
  shouldScaleBackground = false,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Root>) {
  return (
    <DrawerPrimitive.Root
      shouldScaleBackground={shouldScaleBackground}
      {...props}
    />
  );
}

const UiDrawerTrigger = DrawerPrimitive.Trigger;
const UiDrawerPortal = DrawerPrimitive.Portal;
const UiDrawerClose = DrawerPrimitive.Close;

const UiDrawerOverlay = React.forwardRef<
  React.ComponentRef<typeof DrawerPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DrawerPrimitive.Overlay
    ref={ref}
    className={cn(
      'fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[1px]',
      className,
    )}
    {...props}
  />
));
UiDrawerOverlay.displayName = 'UiDrawerOverlay';

const UiDrawerContent = React.forwardRef<
  React.ComponentRef<typeof DrawerPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <UiDrawerPortal>
    <UiDrawerOverlay />
    <DrawerPrimitive.Content
      ref={ref}
      className={cn(
        'fixed inset-x-0 bottom-0 z-50 mt-24 flex max-h-[90vh] flex-col rounded-t-2xl border border-b-0 border-slate-200 bg-white shadow-xl focus:outline-none',
        className,
      )}
      {...props}
    >
      <div className="mx-auto mt-3 h-1.5 w-12 shrink-0 rounded-full bg-slate-200" />
      {children}
    </DrawerPrimitive.Content>
  </UiDrawerPortal>
));
UiDrawerContent.displayName = 'UiDrawerContent';

function UiDrawerHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('flex flex-col gap-1 px-5 pt-4 pb-2 text-left', className)}
      {...props}
    />
  );
}

function UiDrawerFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'mt-auto flex flex-col-reverse gap-2 border-t border-slate-100 px-5 py-4',
        className,
      )}
      {...props}
    />
  );
}

const UiDrawerTitle = React.forwardRef<
  React.ComponentRef<typeof DrawerPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DrawerPrimitive.Title
    ref={ref}
    className={cn('text-lg font-semibold text-slate-900', className)}
    {...props}
  />
));
UiDrawerTitle.displayName = 'UiDrawerTitle';

const UiDrawerDescription = React.forwardRef<
  React.ComponentRef<typeof DrawerPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DrawerPrimitive.Description
    ref={ref}
    className={cn('text-sm text-slate-500', className)}
    {...props}
  />
));
UiDrawerDescription.displayName = 'UiDrawerDescription';

export {
  UiDrawer,
  UiDrawerPortal,
  UiDrawerOverlay,
  UiDrawerTrigger,
  UiDrawerClose,
  UiDrawerContent,
  UiDrawerHeader,
  UiDrawerFooter,
  UiDrawerTitle,
  UiDrawerDescription,
};
