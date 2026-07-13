import { useDispatch, useSelector } from 'react-redux';

/**
 * Custom Redux hooks wrapper to enforce clean architecture and separate store hooks.
 * Provides custom typed useDispatch and useSelector wrappers.
 */

export const useAppDispatch = () => useDispatch();
export const useAppSelector = (selector) => useSelector(selector);
export default { useAppDispatch, useAppSelector };
