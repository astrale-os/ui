/** Reads on past empty pages, until one has a row or is the last. */
export async function readPage<
  Input extends { readonly after?: string; readonly signal: AbortSignal },
  Page extends { readonly next?: string },
>(
  read: (input: Input) => Promise<Page>,
  input: Input,
  rowsOf: (page: Page) => readonly unknown[],
): Promise<Page> {
  let page = await read(input)
  while (rowsOf(page).length === 0 && page.next !== undefined && !input.signal.aborted) {
    page = await read({ ...input, after: page.next })
  }
  return page
}
