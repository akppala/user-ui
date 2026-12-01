import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Pagination } from './pagination'

function renderPagination(overrides: Partial<React.ComponentProps<typeof Pagination>> = {}) {
  const props: React.ComponentProps<typeof Pagination> = {
    totalItems: 45,
    pageSize: 10,
    currentPage: 0,
    setPageSize: vi.fn(),
    onPageChange: vi.fn(),
    ...overrides,
  }
  render(<Pagination {...props} />)
  return props
}

describe('Pagination', () => {
  it('shows the visible item range and two page numbers with ellipses', () => {
    renderPagination()
    expect(screen.getByText('Items: 1-10 of 45')).toBeInTheDocument()
    const pagination = within(screen.getByLabelText('Pagination'))
    expect(pagination.getByText('1', { exact: true })).toBeInTheDocument()
    expect(pagination.getByText('2', { exact: true })).toBeInTheDocument()
    expect(screen.getAllByText('...')).toHaveLength(1)
  })

  it('changes page when a page number is selected', () => {
    const props = renderPagination()
    fireEvent.click(screen.getByText('2', { exact: true }))
    expect(props.onPageChange).toHaveBeenCalledWith(1)
  })

  it('moves backward and forward with the adjacent-page arrows', () => {
    const props = renderPagination({ currentPage: 1 })
    fireEvent.click(screen.getByTitle('Previous page'))
    fireEvent.click(screen.getByTitle('Next page'))
    expect(props.onPageChange).toHaveBeenNthCalledWith(1, 0)
    expect(props.onPageChange).toHaveBeenNthCalledWith(2, 2)
  })

  it('jumps to the first and last pages', () => {
    const props = renderPagination({ currentPage: 2 })
    fireEvent.click(screen.getByRole('button', { name: 'First page' }))
    fireEvent.click(screen.getByRole('button', { name: 'Last page' }))
    expect(props.onPageChange).toHaveBeenNthCalledWith(1, 0)
    expect(props.onPageChange).toHaveBeenNthCalledWith(2, 4)
  })

  it('disables first/previous at the beginning and last/next at the end', () => {
    const onPageChange = vi.fn()
    const { unmount } = render(<Pagination totalItems={45} pageSize={10} currentPage={0} setPageSize={vi.fn()} onPageChange={onPageChange} />)
    expect(screen.getByRole('button', { name: 'First page' })).toBeDisabled()
    expect(screen.getByTitle('Previous page')).toHaveClass('disabled')
    unmount()

    render(<Pagination totalItems={45} pageSize={10} currentPage={4} setPageSize={vi.fn()} onPageChange={onPageChange} />)
    expect(screen.getByRole('button', { name: 'Last page' })).toBeDisabled()
    expect(screen.getByTitle('Next page')).toHaveClass('disabled')
  })

  it('disables navigation when there is only one page', () => {
    renderPagination({ totalItems: 5 })
    expect(screen.getByRole('button', { name: 'First page' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Last page' })).toBeDisabled()
    expect(screen.getByTitle('Next page')).toHaveClass('disabled')
    expect(screen.getByTitle('Previous page')).toHaveClass('disabled')
  })

  it('requests a new page size', () => {
    const props = renderPagination()
    fireEvent.change(screen.getByRole('combobox'), { target: { value: '25' } })
    expect(props.setPageSize).toHaveBeenCalledWith(25)
  })
})
