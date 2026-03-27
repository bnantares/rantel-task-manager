import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Custom validator: Title must not contain only whitespace
 */
export function notOnlyWhitespace(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    
    const isWhitespace = control.value.trim().length === 0;
    return isWhitespace ? { notOnlyWhitespace: { value: control.value } } : null;
  };
}

/**
 * Custom validator: Deadline must be in the future or today
 */
export function futureOrTodayDate(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    
    const inputDate = new Date(control.value);
    const today = new Date();
    console.log(inputDate)
    console.log(today)
    today.setHours(0, 0, 0, 0);
    
    if (inputDate < today) {
      return { futureOrTodayDate: { value: control.value } };
    }
    return null;
  };
}

/**
 * Custom validator: Title minimum word count
 */
export function minWords(min: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    
    const wordCount = control.value.trim().split(/\s+/).filter((w: string) => w.length > 0).length;
    return wordCount < min ? { minWords: { required: min, actual: wordCount } } : null;
  };
}
