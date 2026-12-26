import React from 'react';
import './empty-onboarding.css';

export interface OnboardingStep {
  id: string;
  label: string;
  completed?: boolean;
}

export interface EmptyOnboardingProps {
  title: string;
  description: string;
  steps?: readonly OnboardingStep[];
  primaryLabel?: string;
  secondaryLabel?: string;
  onPrimary?: () => void;
  onSecondary?: () => void;
}

export function EmptyOnboarding({
  title,
  description,
  steps = [],
  primaryLabel = 'Get started',
  secondaryLabel,
  onPrimary,
  onSecondary,
}: EmptyOnboardingProps) {
  const completedCount = steps.filter((step) => step.completed).length;

  return (
    <section className="mk-cm-onboarding" aria-label={title}>
      <h2 className="mk-cm-onboarding-title">{title}</h2>
      <p className="mk-cm-onboarding-desc">{description}</p>

      {steps.length > 0 ? (
        <div className="mk-cm-onboarding-progress">
          <div className="mk-cm-onboarding-progress-meta">
            {completedCount} of {steps.length} complete
          </div>
          <ol className="mk-cm-onboarding-steps">
            {steps.map((step) => (
              <li
                key={step.id}
                className="mk-cm-onboarding-step"
                data-completed={step.completed ? 'true' : 'false'}
              >
                <span className="mk-cm-onboarding-dot" aria-hidden="true">
                  {step.completed ? '✓' : '•'}
                </span>
                <span>{step.label}</span>
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      <div className="mk-cm-onboarding-actions">
        <button type="button" className="mk-cm-onboarding-btn-primary" onClick={onPrimary}>
          {primaryLabel}
        </button>
        {secondaryLabel ? (
          <button type="button" className="mk-cm-onboarding-btn-secondary" onClick={onSecondary}>
            {secondaryLabel}
          </button>
        ) : null}
      </div>
    </section>
  );
}
