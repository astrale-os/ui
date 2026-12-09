import type { schema as language } from '@astrale-os/sdk/schema'

import { KernelSchema, defineSchema, domainIcon } from '@astrale-os/sdk/schema'

import {
  ManageRequest,
  Request,
  TraverseOwnedRequest,
  request,
  request_owned_by,
} from '#schema/modules/request'

export const ORIGIN = 'ui.astrale.ai' as const

export const schema = defineSchema(ORIGIN, {
  name: 'UI',
  /**
   * The application icon (a tray receiving requests), drawn at the small 24 viewBox. Shell clips
   * its corners, so the square fills edge to edge.
   */
  icon: domainIcon({
    small: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g data-layer="background"><path fill="#2b2f45" d="M0 0h24v24H0z"/></g><g fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" data-layer="foreground"><path d="M20 12h-4l-2 3h-4l-2-3H4"/><path d="M7.4 5.1 4 12v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5l-3.4-6.9A2 2 0 0 0 14.8 4H9.2a2 2 0 0 0-1.8 1.1z"/></g></svg>`,
  }),
  dependencies: { kernel: KernelSchema },
  classes: { Request, request_owned_by },
  policies: { ManageRequest, TraverseOwnedRequest },
  functions: { request },
})

export type UiSchema = typeof schema
export type UiDomain = language.DomainOf<typeof schema>
