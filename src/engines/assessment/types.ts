/** Siete resultados de S20. */
export type Outcome =
  'correct' | 'partial' | 'incorrect' | 'incomplete' | 'ambiguous' | 'not_evaluable' | 'technical_error';

/** Políticas por modalidad (S20: no se aplican las mismas reglas a todo). */
export type Policy = 'civics' | 'writing' | 'dictation' | 'translation' | 'pronunciation';

export interface ConceptSpec {
  id: string;
  /** Formulación oficial y variantes aceptadas (en inglés). */
  answers: string[];
}

export interface EvaluationInput {
  policy: Policy;
  answer: string;
  concepts: ConceptSpec[];
  requiredCount: number;
  /** Respuestas incorrectas conocidas: si la respuesta las contiene, no puede ser un acierto limpio. */
  knownWrong?: string[];
}

export interface EvaluationResult {
  outcome: Outcome;
  matchedConceptIds: string[];
  reason?:
    | 'empty'
    | 'negation'
    | 'contains_wrong_answer'
    | 'too_few_concepts'
    | 'partial_overlap'
    | 'no_match'
    | 'profile_data_missing'
    | 'speech_unavailable';
}
