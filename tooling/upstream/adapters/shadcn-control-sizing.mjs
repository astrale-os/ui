import assert from 'node:assert/strict'

const revisions = new Map([
  [
    'badge',
    {
      notes: [
        'Add success, info, and warning variants with the soft treatment of destructive, bound to the Astrale status color tokens.',
      ],
      replacements: [
        [
          "[a]:hover:bg-destructive/20',\n",
          "[a]:hover:bg-destructive/20',\n" +
            '        success:\n' +
            "          'bg-success/10 text-success focus-visible:ring-success/20 dark:bg-success/20 dark:focus-visible:ring-success/40 [a]:hover:bg-success/20',\n" +
            "        info: 'bg-info/10 text-info focus-visible:ring-info/20 dark:bg-info/20 dark:focus-visible:ring-info/40 [a]:hover:bg-info/20',\n" +
            '        warning:\n' +
            "          'bg-warning/10 text-warning focus-visible:ring-warning/20 dark:bg-warning/20 dark:focus-visible:ring-warning/40 [a]:hover:bg-warning/20',\n",
        ],
      ],
    },
  ],
  [
    'button',
    {
      notes: [
        'Bind neutral control text to the foreground token instead of inheriting card or popover text across a different input surface.',
        'Bind default, small, large, and icon dimensions to the public Astrale control-height tokens so render-composed buttons keep themed geometry.',
        'Expose the admitted Button size as data-size after semantic trigger composition.',
        'Bind control transition duration to the Astrale fast motion token.',
        'Bind the button radius to the optional --ui-radius-action token, falling back to the upstream radius of each size while it is unset; a button inside a Button Group keeps the control radius.',
        'Bind the inline padding of default, small, and large buttons to the public --ui-control-padding token (0.625rem, the upstream value), keeping the upstream icon-side offset, so a theme gives pill actions room.',
      ],
      replacements: [
        [
          'transition-all outline-none',
          'transition-all duration-[var(--ui-motion-fast)] outline-none',
        ],
        ['h-8 gap-1.5 px-2.5', 'h-(--ui-control-height) gap-1.5 px-2.5'],
        [
          'h-7 gap-1 rounded-[min(var(--radius-md),12px)]',
          'h-(--ui-control-height-sm) gap-1 rounded-[var(--ui-radius-action,min(var(--radius-md),12px))]',
        ],
        ['h-9 gap-1.5 px-2.5', 'h-(--ui-control-height-lg) gap-1.5 px-2.5'],
        ['size-8', 'size-(--ui-control-height)'],
        [
          'size-7 rounded-[min(var(--radius-md),12px)]',
          'size-(--ui-control-height-sm) rounded-[var(--ui-radius-action,min(var(--radius-md),12px))]',
        ],
        ['size-9', 'size-(--ui-control-height-lg)'],
        [
          'data-slot="button"\n      className=',
          'data-slot="button"\n      data-size={size}\n      className=',
        ],
        [
          'border-border bg-background hover:bg-muted',
          'border-border bg-background text-foreground hover:bg-muted',
        ],
        [
          'items-center justify-center rounded-lg border',
          'items-center justify-center rounded-[var(--ui-radius-action,var(--radius-lg))] in-data-[slot=button-group]:rounded-lg border',
        ],
        [
          'h-6 gap-1 rounded-[min(var(--radius-md),10px)]',
          'h-6 gap-1 rounded-[var(--ui-radius-action,min(var(--radius-md),10px))]',
        ],
        [
          'size-6 rounded-[min(var(--radius-md),10px)]',
          'size-6 rounded-[var(--ui-radius-action,min(var(--radius-md),10px))]',
        ],
        [
          'h-(--ui-control-height) gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2',
          'h-(--ui-control-height) gap-1.5 px-(--ui-control-padding) has-data-[icon=inline-end]:pr-[calc(var(--ui-control-padding)-0.125rem)] has-data-[icon=inline-start]:pl-[calc(var(--ui-control-padding)-0.125rem)]',
        ],
        [
          'h-(--ui-control-height-lg) gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2',
          'h-(--ui-control-height-lg) gap-1.5 px-(--ui-control-padding) has-data-[icon=inline-end]:pr-[calc(var(--ui-control-padding)-0.125rem)] has-data-[icon=inline-start]:pl-[calc(var(--ui-control-padding)-0.125rem)]',
        ],
        [
          'px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5',
          'px-(--ui-control-padding) text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-[calc(var(--ui-control-padding)-0.25rem)] has-data-[icon=inline-start]:pl-[calc(var(--ui-control-padding)-0.25rem)]',
        ],
      ],
    },
  ],
  [
    'input',
    {
      notes: [
        'Bind neutral control text to the foreground token instead of inheriting card or popover text across a different input surface.',
        'Bind the Input height and transition duration to the public Astrale control and motion tokens so composed input slots retain themed geometry.',
        'Bind the inline padding to the public --ui-control-padding token (0.625rem, the upstream value) so text in every control starts at the same inset.',
      ],
      replacements: [
        [
          'h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base transition-colors outline-none',
          'h-(--ui-control-height) w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base transition-colors duration-[var(--ui-motion-fast)] outline-none',
        ],
        ['py-1 text-base transition-colors', 'py-1 text-base text-foreground transition-colors'],
        [
          'bg-transparent px-2.5 py-1 text-base',
          'bg-transparent px-(--ui-control-padding) py-1 text-base',
        ],
      ],
    },
  ],
  [
    'input-group',
    {
      notes: [
        'Bind neutral control text to the foreground token instead of inheriting card or popover text across a different input surface.',
        'Bind the Input Group wrapper height and transition duration to the public Astrale control and motion tokens.',
        'Route the Input Group action size through Button so its local compact variants keep their intended dimensions without a slot-based minimum.',
        'Bind the inline padding of block-aligned addons to the public --ui-control-padding token (0.625rem, the upstream value) so they stay aligned with the input text.',
      ],
      replacements: [
        [
          'group/input-group relative flex h-8 w-full min-w-0 items-center rounded-lg border border-input transition-colors outline-none',
          'group/input-group relative flex h-(--ui-control-height) w-full min-w-0 items-center rounded-lg border border-input transition-colors duration-[var(--ui-motion-fast)] outline-none',
        ],
        [
          'type={type}\n      data-size={size}\n      variant={variant}',
          'type={type}\n      variant={variant}\n      size={size}',
        ],
        [
          'border border-input transition-colors',
          'border border-input text-foreground transition-colors',
        ],
        ['justify-start px-2.5 pt-2', 'justify-start px-(--ui-control-padding) pt-2'],
        ['justify-start px-2.5 pb-2', 'justify-start px-(--ui-control-padding) pb-2'],
      ],
    },
  ],
  [
    'native-select',
    {
      notes: [
        'Bind neutral control text to the foreground token instead of inheriting card or popover text across a different input surface.',
        'Bind default and small Native Select heights and transition duration to the public Astrale control and motion tokens.',
        'Bind the inline padding to the public --ui-control-padding token (0.625rem, the upstream value) so text in every control starts at the same inset.',
      ],
      replacements: [
        [
          'h-8 w-full min-w-0 appearance-none rounded-lg border border-input bg-transparent py-1 pr-8 pl-2.5 text-sm transition-colors outline-none',
          'h-(--ui-control-height) w-full min-w-0 appearance-none rounded-lg border border-input bg-transparent py-1 pr-8 pl-2.5 text-sm transition-colors duration-[var(--ui-motion-fast)] outline-none',
        ],
        ['data-[size=sm]:h-7', 'data-[size=sm]:h-(--ui-control-height-sm)'],
        ['pl-2.5 text-sm transition-colors', 'pl-2.5 text-sm text-foreground transition-colors'],
        ['py-1 pr-8 pl-2.5', 'py-1 pr-8 pl-(--ui-control-padding)'],
      ],
    },
  ],
  [
    'select',
    {
      notes: [
        'Bind neutral control text to the foreground token instead of inheriting card or popover text across a different input surface.',
        'Bind default and small Select Trigger heights and transition duration to the public Astrale control and motion tokens.',
        'Bind the floating layer to the public --ui-z-floating token (50, the upstream value) so floating elements keep stacking by mount order while the toast viewport sits above them.',
        'Bind the inline padding to the public --ui-control-padding token (0.625rem, the upstream value) so text in every control starts at the same inset. The trigger keeps the upstream offset on its chevron side.',
      ],
      replacements: [
        [
          'text-sm whitespace-nowrap transition-colors outline-none',
          'text-sm whitespace-nowrap transition-colors duration-[var(--ui-motion-fast)] outline-none',
        ],
        [
          'data-[size=default]:h-8 data-[size=sm]:h-7',
          'data-[size=default]:h-(--ui-control-height) data-[size=sm]:h-(--ui-control-height-sm)',
        ],
        ['pl-2.5 text-sm whitespace-nowrap', 'pl-2.5 text-sm text-foreground whitespace-nowrap'],
        ['className="isolate z-50"', 'className="isolate z-(--ui-z-floating)"'],
        [
          'isolate z-50 max-h-(--available-height)',
          'isolate z-(--ui-z-floating) max-h-(--available-height)',
        ],
        [
          'py-2 pr-2 pl-2.5',
          'py-2 pr-[calc(var(--ui-control-padding)-0.125rem)] pl-(--ui-control-padding)',
        ],
      ],
    },
  ],
  [
    'textarea',
    {
      notes: [
        'Bind neutral control text to the foreground token instead of inheriting card or popover text across a different input surface.',
        'Bind the inline padding to the public --ui-control-padding token (0.625rem, the upstream value) so text in every control starts at the same inset.',
      ],
      replacements: [
        ['py-2 text-base transition-colors', 'py-2 text-base text-foreground transition-colors'],
        ['px-2.5 py-2 text-base', 'px-(--ui-control-padding) py-2 text-base'],
      ],
    },
  ],
  [
    'input-otp',
    {
      notes: [
        'Bind neutral control text to the foreground token instead of inheriting card or popover text across a different input surface.',
      ],
      replacements: [
        [
          'border-input text-sm transition-all',
          'border-input text-sm text-foreground transition-all',
        ],
      ],
    },
  ],
  [
    'alert-dialog',
    {
      notes: [
        'Bind the floating layer to the public --ui-z-floating token (50, the upstream value) so floating elements keep stacking by mount order while the toast viewport sits above them.',
        'Bind the modal backdrop to the public --ui-backdrop token (black at 10% alpha, the upstream value) so a theme sets the scrim color.',
        'Bind the panel inset and gap to the public --ui-panel-spacing token (1rem, the upstream value) so a theme sets panel spacing in one place. The footer bleeds by the same amount.',
      ],
      replacements: [
        ['isolate z-50 bg-black/10', 'isolate z-(--ui-z-floating) bg-black/10'],
        ['left-1/2 z-50 grid', 'left-1/2 z-(--ui-z-floating) grid'],
        ['bg-black/10', 'bg-(--ui-backdrop)'],
        [
          '-translate-y-1/2 gap-4 rounded-xl bg-popover p-4',
          '-translate-y-1/2 gap-(--ui-panel-spacing) rounded-xl bg-popover p-(--ui-panel-spacing)',
        ],
        [
          '-mx-4 -mb-4 flex flex-col-reverse gap-2 rounded-b-xl border-t bg-muted/50 p-4',
          '-mx-(--ui-panel-spacing) -mb-(--ui-panel-spacing) flex flex-col-reverse gap-2 rounded-b-xl border-t bg-muted/50 p-(--ui-panel-spacing)',
        ],
      ],
    },
  ],
  [
    'card',
    {
      notes: [
        'Bind the card spacing to the public --ui-panel-spacing token (1rem, the upstream value); the small size keeps the upstream three quarters of it.',
      ],
      replacements: [
        ['[--card-spacing:--spacing(4)]', '[--card-spacing:var(--ui-panel-spacing)]'],
        [
          'data-[size=sm]:[--card-spacing:--spacing(3)]',
          'data-[size=sm]:[--card-spacing:calc(var(--ui-panel-spacing)*0.75)]',
        ],
      ],
    },
  ],
  [
    'context-menu',
    {
      notes: [
        'Bind the floating layer to the public --ui-z-floating token (50, the upstream value) so floating elements keep stacking by mount order while the toast viewport sits above them.',
        'Make a group label outside its group render inside a group it adds, instead of failing the whole View with the Base UI MenuGroupContext error #31; inside a Group or RadioGroup it renders as upstream.',
      ],
      replacements: [
        ['isolate z-50 outline-none', 'isolate z-(--ui-z-floating) outline-none'],
        ["'z-50 max-h-(--available-height)", "'z-(--ui-z-floating) max-h-(--available-height)"],
        [
          'function ContextMenuGroup({ ...props }: ContextMenuPrimitive.Group.Props) {\n  return (\n    <ContextMenuPrimitive.Group data-slot="context-menu-group" {...props} />\n  )\n}',
          '// A group label needs its group: Base UI throws (error #31) and the whole View fails\n// when one renders outside it, so ContextMenuLabel adds the group it is missing.\nconst ContextMenuGroupPresence = React.createContext(false)\n\nfunction ContextMenuGroup({ children, ...props }: ContextMenuPrimitive.Group.Props) {\n  return (\n    <ContextMenuPrimitive.Group data-slot="context-menu-group" {...props}>\n      <ContextMenuGroupPresence.Provider value>{children}</ContextMenuGroupPresence.Provider>\n    </ContextMenuPrimitive.Group>\n  )\n}',
        ],
        [
          '}) {\n  return (\n    <ContextMenuPrimitive.GroupLabel',
          '}) {\n  const label = (\n    <ContextMenuPrimitive.GroupLabel',
        ],
        [
          '  )\n}\n\nfunction ContextMenuItem(',
          '  )\n  const insideGroup = React.useContext(ContextMenuGroupPresence)\n  return insideGroup ? (\n    label\n  ) : (\n    <ContextMenuPrimitive.Group data-slot="context-menu-group">{label}</ContextMenuPrimitive.Group>\n  )\n}\n\nfunction ContextMenuItem(',
        ],
        [
          'function ContextMenuRadioGroup({\n  ...props\n}: ContextMenuPrimitive.RadioGroup.Props) {\n  return (\n    <ContextMenuPrimitive.RadioGroup\n      data-slot="context-menu-radio-group"\n      {...props}\n    />\n  )\n}',
          'function ContextMenuRadioGroup({ children, ...props }: ContextMenuPrimitive.RadioGroup.Props) {\n  return (\n    <ContextMenuPrimitive.RadioGroup data-slot="context-menu-radio-group" {...props}>\n      <ContextMenuGroupPresence.Provider value>{children}</ContextMenuGroupPresence.Provider>\n    </ContextMenuPrimitive.RadioGroup>\n  )\n}',
        ],
      ],
    },
  ],
  [
    'dialog',
    {
      notes: [
        'Bind the floating layer to the public --ui-z-floating token (50, the upstream value) so floating elements keep stacking by mount order while the toast viewport sits above them.',
        'Bind the modal backdrop to the public --ui-backdrop token (black at 10% alpha, the upstream value) so a theme sets the scrim color.',
        'Bind the panel inset and gap to the public --ui-panel-spacing token (1rem, the upstream value) so a theme sets panel spacing in one place. The footer bleeds by the same amount.',
      ],
      replacements: [
        ['isolate z-50 bg-black/10', 'isolate z-(--ui-z-floating) bg-black/10'],
        ['left-1/2 z-50 grid', 'left-1/2 z-(--ui-z-floating) grid'],
        ['bg-black/10', 'bg-(--ui-backdrop)'],
        [
          '-translate-y-1/2 gap-4 rounded-xl bg-popover p-4',
          '-translate-y-1/2 gap-(--ui-panel-spacing) rounded-xl bg-popover p-(--ui-panel-spacing)',
        ],
        [
          '-mx-4 -mb-4 flex flex-col-reverse gap-2 rounded-b-xl border-t bg-muted/50 p-4',
          '-mx-(--ui-panel-spacing) -mb-(--ui-panel-spacing) flex flex-col-reverse gap-2 rounded-b-xl border-t bg-muted/50 p-(--ui-panel-spacing)',
        ],
      ],
    },
  ],
  [
    'drawer',
    {
      notes: [
        'Bind the floating layer to the public --ui-z-floating token (50, the upstream value) so floating elements keep stacking by mount order while the toast viewport sits above them.',
        'Bind the modal backdrop to the public --ui-backdrop token (black at 10% alpha, the upstream value) so a theme sets the scrim color.',
        'Bind the panel inset and gap to the public --ui-panel-spacing token (1rem, the upstream value) so a theme sets panel spacing in one place.',
      ],
      replacements: [
        ['inset-0 z-50 min-h-dvh', 'inset-0 z-(--ui-z-floating) min-h-dvh'],
        ['inset-0 z-50 select-none', 'inset-0 z-(--ui-z-floating) select-none'],
        ['fixed z-50 m-(--drawer-inset,0px)', 'fixed z-(--ui-z-floating) m-(--drawer-inset,0px)'],
        ['bg-black/10', 'bg-(--ui-backdrop)'],
        [
          'flex shrink-0 flex-col gap-0.5 p-4 pb-0',
          'flex shrink-0 flex-col gap-0.5 p-(--ui-panel-spacing) pb-0',
        ],
        [
          'mt-auto flex shrink-0 flex-col gap-2 p-4 pt-0',
          'mt-auto flex shrink-0 flex-col gap-2 p-(--ui-panel-spacing) pt-0',
        ],
      ],
    },
  ],
  [
    'dropdown-menu',
    {
      notes: [
        'Bind the floating layer to the public --ui-z-floating token (50, the upstream value) so floating elements keep stacking by mount order while the toast viewport sits above them.',
        'Make a group label outside its group render inside a group it adds, instead of failing the whole View with the Base UI MenuGroupContext error #31; inside a Group or RadioGroup it renders as upstream.',
      ],
      replacements: [
        ['isolate z-50 outline-none', 'isolate z-(--ui-z-floating) outline-none'],
        ["'z-50 max-h-(--available-height)", "'z-(--ui-z-floating) max-h-(--available-height)"],
        [
          'function DropdownMenuGroup({ ...props }: MenuPrimitive.Group.Props) {\n  return <MenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />\n}',
          '// A group label needs its group: Base UI throws (error #31) and the whole View fails\n// when one renders outside it, so DropdownMenuLabel adds the group it is missing.\nconst DropdownMenuGroupPresence = React.createContext(false)\n\nfunction DropdownMenuGroup({ children, ...props }: MenuPrimitive.Group.Props) {\n  return (\n    <MenuPrimitive.Group data-slot="dropdown-menu-group" {...props}>\n      <DropdownMenuGroupPresence.Provider value>{children}</DropdownMenuGroupPresence.Provider>\n    </MenuPrimitive.Group>\n  )\n}',
        ],
        [
          '}) {\n  return (\n    <MenuPrimitive.GroupLabel',
          '}) {\n  const label = (\n    <MenuPrimitive.GroupLabel',
        ],
        [
          '  )\n}\n\nfunction DropdownMenuItem(',
          '  )\n  const insideGroup = React.useContext(DropdownMenuGroupPresence)\n  return insideGroup ? (\n    label\n  ) : (\n    <MenuPrimitive.Group data-slot="dropdown-menu-group">{label}</MenuPrimitive.Group>\n  )\n}\n\nfunction DropdownMenuItem(',
        ],
        [
          'function DropdownMenuRadioGroup({ ...props }: MenuPrimitive.RadioGroup.Props) {\n  return (\n    <MenuPrimitive.RadioGroup\n      data-slot="dropdown-menu-radio-group"\n      {...props}\n    />\n  )\n}',
          'function DropdownMenuRadioGroup({ children, ...props }: MenuPrimitive.RadioGroup.Props) {\n  return (\n    <MenuPrimitive.RadioGroup data-slot="dropdown-menu-radio-group" {...props}>\n      <DropdownMenuGroupPresence.Provider value>{children}</DropdownMenuGroupPresence.Provider>\n    </MenuPrimitive.RadioGroup>\n  )\n}',
        ],
      ],
    },
  ],
  [
    'hover-card',
    {
      notes: [
        'Bind the floating layer to the public --ui-z-floating token (50, the upstream value) so floating elements keep stacking by mount order while the toast viewport sits above them.',
      ],
      replacements: [
        ['className="isolate z-50"', 'className="isolate z-(--ui-z-floating)"'],
        ["'z-50 w-64", "'z-(--ui-z-floating) w-64"],
      ],
    },
  ],
  [
    'navigation-menu',
    {
      notes: [
        'Bind the floating layer to the public --ui-z-floating token (50, the upstream value) so floating elements keep stacking by mount order while the toast viewport sits above them.',
      ],
      replacements: [
        [
          'isolate z-50 h-(--positioner-height)',
          'isolate z-(--ui-z-floating) h-(--positioner-height)',
        ],
      ],
    },
  ],
  [
    'popover',
    {
      notes: [
        'Bind the floating layer to the public --ui-z-floating token (50, the upstream value) so floating elements keep stacking by mount order while the toast viewport sits above them.',
      ],
      replacements: [
        ['className="isolate z-50"', 'className="isolate z-(--ui-z-floating)"'],
        ["'z-50 flex", "'z-(--ui-z-floating) flex"],
      ],
    },
  ],
  [
    'sheet',
    {
      notes: [
        'Bind the floating layer to the public --ui-z-floating token (50, the upstream value) so floating elements keep stacking by mount order while the toast viewport sits above them.',
        'Bind the modal backdrop to the public --ui-backdrop token (black at 10% alpha, the upstream value) so a theme sets the scrim color.',
        'Bind the panel inset and gap to the public --ui-panel-spacing token (1rem, the upstream value) so a theme sets panel spacing in one place.',
      ],
      replacements: [
        ['inset-0 z-50 bg-black/10', 'inset-0 z-(--ui-z-floating) bg-black/10'],
        ['fixed z-50 flex', 'fixed z-(--ui-z-floating) flex'],
        ['bg-black/10', 'bg-(--ui-backdrop)'],
        ['flex flex-col gap-4 bg-popover', 'flex flex-col gap-(--ui-panel-spacing) bg-popover'],
        ['flex flex-col gap-0.5 p-4', 'flex flex-col gap-0.5 p-(--ui-panel-spacing)'],
        ['mt-auto flex flex-col gap-2 p-4', 'mt-auto flex flex-col gap-2 p-(--ui-panel-spacing)'],
      ],
    },
  ],
  [
    'sonner',
    {
      notes: [
        'Pass the system color scheme to Sonner directly instead of reading it through next-themes, so the component no longer depends on the Next.js ecosystem. Without a next-themes provider the upstream code already resolved to the system scheme, and consumers can still override it with the theme prop.',
      ],
      replacements: [
        [
          "} from 'lucide-react'\nimport { useTheme } from 'next-themes'\n",
          "} from 'lucide-react'\n",
        ],
        ["=> {\n  const { theme = 'system' } = useTheme()\n\n  return (", '=> {\n  return ('],
        ["theme={theme as ToasterProps['theme']}", 'theme="system"'],
      ],
    },
  ],
  [
    'toast',
    {
      notes: [
        'Bind the toast viewport to the public --ui-z-toast token, above --ui-z-floating, so a toast raised while a modal dialog is open renders above its backdrop instead of under it.',
      ],
      replacements: [['bottom-4 z-50 mx-auto', 'bottom-4 z-(--ui-z-toast) mx-auto']],
    },
  ],
  [
    'toggle',
    {
      notes: [
        'Bind the toggle radius to the optional --ui-radius-action token, falling back to the upstream radius of each size while it is unset.',
      ],
      replacements: [
        [
          'justify-center gap-1 rounded-lg text-sm',
          'justify-center gap-1 rounded-[var(--ui-radius-action,var(--radius-lg))] text-sm',
        ],
        [
          'h-7 min-w-7 rounded-[min(var(--radius-md),12px)]',
          'h-7 min-w-7 rounded-[var(--ui-radius-action,min(var(--radius-md),12px))]',
        ],
      ],
    },
  ],
  [
    'tooltip',
    {
      notes: [
        'Bind the floating layer to the public --ui-z-floating token (50, the upstream value) so floating elements keep stacking by mount order while the toast viewport sits above them.',
      ],
      replacements: [
        ['className="isolate z-50"', 'className="isolate z-(--ui-z-floating)"'],
        ["'z-50 inline-flex", "'z-(--ui-z-floating) inline-flex"],
      ],
    },
  ],
])

function replaceExactly(content, from, to, label) {
  assert.equal(content.split(from).length - 1, 1, `${label} must match exactly once`)
  return content.replace(from, to)
}

export function shadcnControlRevision(name) {
  const revision = revisions.get(name)
  return revision ? { adaptation: 'astrale-revision', notes: revision.notes } : undefined
}

export function adaptShadcnControlSizing(name, content) {
  const revision = revisions.get(name)
  if (!revision) return content
  return revision.replacements.reduce(
    (adapted, [upstream, astrale], index) =>
      replaceExactly(adapted, upstream, astrale, `@shadcn/${name} adaptation ${index + 1}`),
    content,
  )
}

export function restoreShadcnControlSizing(name, content) {
  const revision = revisions.get(name)
  if (!revision) return content
  return [...revision.replacements]
    .reverse()
    .reduce(
      (restored, [upstream, astrale], index) =>
        replaceExactly(
          restored,
          astrale,
          upstream,
          `@shadcn/${name} reverse adaptation ${revision.replacements.length - index}`,
        ),
      content,
    )
}
