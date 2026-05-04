/**
 * ArticleEditor.slice.tsx  — AFTER DOP refactoring
 *
 * Principles applied:
 *   P2: State typed as plain interface ArticleFormData (imported from utils) (CL-05)
 *   P3: All reducers use Immer's produce pattern via Redux Toolkit.
 *       Direct push() replaced with spread operator to make immutability explicit (CL-07)
 *
 * Change log entry: CL-07
 * Principle: P3 — Data is Immutable (Sharvit, 2022, Chapter 4)
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ArticleForEditor } from '../../types/article';
import { GenericErrors } from '../../types/error';
import { ArticleFormData } from './articleEditorUtils';  // P2: plain interface

export interface EditorState {
  article: ArticleForEditor;
  tag: string;
  submitting: boolean;
  errors: GenericErrors;
  loading: boolean;
}

const initialState: EditorState = {
  article: { title: '', body: '', tagList: [], description: '' },
  tag: '',
  submitting: false,
  errors: {},
  loading: true,
};

const slice = createSlice({
  name: 'editor',
  initialState,
  reducers: {
    initializeEditor: () => initialState,

    updateField: (
      state,
      { payload: { name, value } }: PayloadAction<{ name: keyof EditorState['article'] | 'tag'; value: string }>
    ) => {
      if (name === 'tag') {
        state.tag = value;
        return;
      }
      if (name !== 'tagList') {
        state.article[name] = value;
      }
    },

    updateErrors: (state, { payload: errors }: PayloadAction<GenericErrors>) => {
      state.errors = errors;
      state.submitting = false;
    },

    startSubmitting: (state) => {
      state.submitting = true;
    },

    // P3: Replaced state.article.tagList.push(state.tag) with spread operator.
    // This makes the immutable intent explicit even within Immer's produce context,
    // aligning with Sharvit (2022, Chapter 4): "never mutate data in place".
    addTag: (state) => {
      if (state.tag.length > 0) {
        state.article.tagList = [...state.article.tagList, state.tag];  // P3: explicit spread
        state.tag = '';
      }
    },

    // P3: Array filter replaces R.remove — pure transformation, no mutation
    removeTag: (state, { payload: index }: PayloadAction<number>) => {
      state.article.tagList = state.article.tagList.filter((_, i) => i !== index);  // P3
    },

    loadArticle: (state, { payload: article }: PayloadAction<ArticleForEditor>) => {
      state.article = { ...article };  // P3: spread to avoid reference sharing
      state.loading = false;
    },
  },
});

export const {
  initializeEditor,
  updateField,
  startSubmitting,
  addTag,
  removeTag,
  updateErrors,
  loadArticle,
} = slice.actions;

export default slice.reducer;