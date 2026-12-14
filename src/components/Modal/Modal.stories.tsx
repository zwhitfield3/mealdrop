import type { Meta, StoryObj } from '@storybook/react-vite'
import { useEffect, useState } from 'react'
import { expect, fn, waitFor } from 'storybook/test'

import { Button } from '../Button'
import { Body } from '../typography'
import { breakpoints } from '../../styles/breakpoints'

import { Modal } from './Modal'

const meta = {
  title: 'Components/Modal',
  component: Modal,
  parameters: {
    // This makes it so that the modal is loaded inside of an iframe in docs mode.
    // If it's not rendered in an iframe, the modal is going to open on top of Storybook itself!
    docs: { inlineStories: false, iframeHeight: 600 },
    design: {
      type: 'figma',
      url: 'https://www.figma.com/file/3Q1HTCalD0lJnNvcMoEw1x/Mealdrop?type=design&node-id=1138-3227&mode=design&t=zmyrZnTzOLfLqBwr-4',
    },
  },
  decorators: [
    (StoryEl) => (
      <>
        <div id="modal" />
        <StoryEl />
      </>
    ),
  ],
  args: {
    isOpen: false,
    /*
    The following line emulates the event handler that would be passed to the component
    Read more about the `fn` utility function at
    https://storybook.js.org/docs/essentials/actions#via-storybooktest-fn-spy-function
    */
    onClose: fn(),
  },
  render: (args) => {
    const [isOpen, setIsOpen] = useState(false)
    const openModal = () => setIsOpen(true)
    const closeModal = () => setIsOpen(false)

    useEffect(() => {
      setIsOpen(true)
    }, [])

    return (
      <>
        <Body>Press ESC to close modal or click on the close icon!</Body>
        <Button onClick={openModal}>Open modal</Button>
        <Modal
          size={args.size}
          variant={args.variant}
          showCancelButton={args.showCancelButton}
          isOpen={isOpen}
          onClose={() => {
            closeModal()
          }}
        >
          <Body
            style={
              // The half-size modal is only 136px tall, so tighten the padding to keep the content clear of the Cancel button
              args.size === 'half' ? { padding: '0.75rem 1rem', margin: 0 } : { padding: '1.5rem' }
            }
          >
            Some content here
          </Body>
        </Modal>
      </>
    )
  },
} satisfies Meta<typeof Modal>

export default meta
type Story = StoryObj<typeof meta>

export const Desktop: Story = {}

export const Mobile: Story = {
  globals: {
    viewport: { value: 'iphonex', isRotated: false },
  },
}

export const ClosesWithButton: Story = {
  play: async ({ canvas, userEvent }) => {
    await waitFor(() => expect(canvas.getByTestId('modal')).toBeVisible())
    await userEvent.click(canvas.getByRole('button', { name: 'close modal' }))
    await waitFor(() => expect(canvas.queryByTestId('modal')).not.toBeInTheDocument())
  },
}

export const ClosesWithEscape: Story = {
  play: async ({ canvas, userEvent }) => {
    await waitFor(() => expect(canvas.getByTestId('modal')).toBeVisible())
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(canvas.queryByTestId('modal')).not.toBeInTheDocument())
  },
}

export const ReopensFromButton: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'close modal' }))
    await waitFor(() => expect(canvas.queryByTestId('modal')).not.toBeInTheDocument())
    await userEvent.click(canvas.getByRole('button', { name: 'Open modal' }))
    await waitFor(() => expect(canvas.getByTestId('modal')).toBeVisible())
  },
}

/** Half the width and height of the default modal, orange panel, Cancel button bottom-left. */
export const HalfSizeOrange: Story = {
  args: {
    size: 'half',
    variant: 'orange',
    showCancelButton: true,
  },
  play: async ({ canvas }) => {
    const modal = await canvas.findByTestId('modal')
    await waitFor(() => expect(modal).toBeVisible())
    await expect(canvas.getByRole('button', { name: 'Cancel' })).toBeVisible()
    // On desktop the default modal is 600x272, so the half-size modal must be 300x136
    if (window.matchMedia(breakpoints.M).matches) {
      await expect(modal.offsetWidth).toBe(300)
      await expect(modal.offsetHeight).toBe(136)
    }
  },
}

export const HalfSizeOrangeClosesWithCancel: Story = {
  args: HalfSizeOrange.args,
  play: async ({ canvas, userEvent }) => {
    await waitFor(() => expect(canvas.getByTestId('modal')).toBeVisible())
    await userEvent.click(canvas.getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(canvas.queryByTestId('modal')).not.toBeInTheDocument())
  },
}
