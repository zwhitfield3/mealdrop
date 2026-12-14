import * as React from 'react'
import { CSSTransition } from 'react-transition-group'

import { Portal } from '../Portal'
import { useKey } from '../../hooks/useKeyboard'
import { Button } from '../Button'
import { useLockBodyScroll } from '../../hooks/useBodyScrollLock'

import { ModalContent, TopBar, BottomBar, Backdrop } from './Modal.styles'
import type { ModalSize, ModalVariant } from './Modal.styles'

type ModalProps = {
  isOpen: boolean
  onClose: () => void
  /** Size of the modal. `half` is half the width and height of the default modal. */
  size?: ModalSize
  /** Color variant of the modal panel. */
  variant?: ModalVariant
  /** Shows a Cancel button at the bottom-left that closes the modal, same as the close icon. */
  showCancelButton?: boolean
}

export const Modal: React.FC<React.PropsWithChildren<ModalProps>> = ({
  children,
  isOpen,
  onClose,
  size = 'default',
  variant = 'default',
  showCancelButton = false,
}) => {
  useKey('escape', onClose)
  useLockBodyScroll(isOpen)
  const contentRef = React.useRef(null)
  const backdropRef = React.useRef(null)

  return (
    <Portal selector="#modal">
      <CSSTransition
        in={isOpen}
        timeout={300}
        classNames="modal"
        unmountOnExit
        nodeRef={contentRef}
      >
        <ModalContent data-testid="modal" ref={contentRef} $size={size} $variant={variant}>
          <TopBar>
            <Button
              data-testid="modal-close-btn"
              onClick={onClose}
              clear
              round
              icon="cross"
              aria-label="close modal"
              iconSize={16}
            />
          </TopBar>
          {children}
          {showCancelButton && (
            <BottomBar>
              <Button data-testid="modal-cancel-btn" onClick={onClose}>
                Cancel
              </Button>
            </BottomBar>
          )}
        </ModalContent>
      </CSSTransition>

      <CSSTransition
        in={isOpen}
        timeout={300}
        classNames="backdrop"
        unmountOnExit
        nodeRef={backdropRef}
      >
        <Backdrop data-testid="modal-backdrop" ref={backdropRef} onClick={onClose} />
      </CSSTransition>
    </Portal>
  )
}
