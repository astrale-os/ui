import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, test } from 'vitest'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from './index.js'

afterEach(cleanup)

describe('DropdownMenuLabel', () => {
  test('renders outside a DropdownMenuGroup instead of failing the View', () => {
    render(
      <DropdownMenu open>
        <DropdownMenuTrigger>Open</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuLabel>Account</DropdownMenuLabel>
          <DropdownMenuItem>Profile</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    )
    expect(screen.getByText('Account')).toBeTruthy()
    expect(screen.getByText('Account').closest('[data-slot="dropdown-menu-group"]')).toBeTruthy()
  })

  test('adds no second group inside a DropdownMenuGroup', () => {
    render(
      <DropdownMenu open>
        <DropdownMenuTrigger>Open</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuGroup>
            <DropdownMenuLabel>Account</DropdownMenuLabel>
            <DropdownMenuItem>Profile</DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>,
    )
    expect(document.querySelectorAll('[data-slot="dropdown-menu-group"]')).toHaveLength(1)
    expect(screen.getByRole('group', { name: 'Account' })).toBeTruthy()
  })
  test('adds no group inside a DropdownMenuRadioGroup', () => {
    render(
      <DropdownMenu open>
        <DropdownMenuTrigger>Open</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuRadioGroup value="a">
            <DropdownMenuLabel>Sort</DropdownMenuLabel>
            <DropdownMenuRadioItem value="a">Name</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>,
    )
    expect(document.querySelectorAll('[data-slot="dropdown-menu-group"]')).toHaveLength(0)
    expect(screen.getByText('Sort')).toBeTruthy()
  })
})
