import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  motion,
  AnimatePresence,
  MotionConfig,
} from "framer-motion";

import {
  forgotPassword,
  verifyResetOtp,
  resetPassword,
} from "../../services/auth.service";

/* ---------- Animation variants ---------- */

const formVariants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.05,
    },
  },
};

const fieldVariants = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: "easeOut" },
  },
};

/* ---------- Shared styles ---------- */

const inputClass =
  "w-full rounded-xl border border-[#E8E6F2] bg-[#FBFAFE] px-4 py-3 text-sm text-[#2B2640] outline-none transition placeholder:text-[#A9A5BF] hover:border-violet-300 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100";

const labelClass = "mb-2 block text-sm font-medium text-[#2B2640]";

const primaryButtonClass =
  "flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition-colors hover:bg-violet-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-violet-200 disabled:cursor-not-allowed disabled:opacity-60";

/* ---------- Invoice preview ---------- */

const InvoicePreview = () => (
  <motion.div
    initial={{ opacity: 0, y: 24, rotate: 1 }}
    animate={{ opacity: 1, y: 0, rotate: 2 }}
    transition={{ duration: 0.6, ease: "easeOut", delay: 0.15 }}
    className="relative w-full max-w-sm rounded-2xl bg-white p-6 text-[#2B2640] shadow-2xl shadow-black/30"
  >
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-semibold">INV-2026-002</p>
        <p className="mt-0.5 text-xs text-[#6B6785]">
          Due 30 Oct 2026
        </p>
      </div>

      <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200">
        Unpaid
      </span>
    </div>

    <div className="mt-5 space-y-3 border-t border-[#E8E6F2] pt-4 text-sm">
      <div className="flex justify-between gap-3">
        <span className="text-[#6B6785]">Logo design</span>
        <span className="font-medium">₹18,000</span>
      </div>

      <div className="flex justify-between gap-3">
        <span className="text-[#6B6785]">Brand guidelines</span>
        <span className="font-medium">₹7,000</span>
      </div>

      <div className="flex justify-between gap-3">
        <span className="text-[#6B6785]">GST 18%</span>
        <span className="font-medium">₹4,500</span>
      </div>
    </div>

    <div className="mt-4 flex items-center justify-between border-t border-[#E8E6F2] pt-4">
      <span className="text-sm font-medium">Total</span>
      <span className="text-xl font-bold text-violet-700">
        ₹29,500
      </span>
    </div>
  </motion.div>
);

/* ---------- Loading spinner ---------- */

const Spinner = () => (
  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
);

/* ---------- Main component ---------- */

const ForgotPassword = () => {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  /* ---------- Step 1: Send OTP ---------- */


  const handleSendOtp = async (e) => {
    e.preventDefault();
    clearMessages();

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    try {
      setLoading(true);

      const data = await forgotPassword(email.trim());

      // Proceed only after the backend successfully sends the OTP.
      setStep(2);
      setSuccess(data.message || "OTP sent successfully. Please check your inbox.");
    } catch (err) {
      // Displays the backend message for unregistered emails.
      setError(err.message || "Unable to send OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };


  /* ---------- Step 2: Verify OTP ---------- */

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    clearMessages();

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);

      const data = await verifyResetOtp({
        email: email.trim(),
        otp,
      });

      if (!data.resetToken) {
        throw new Error("Reset token was not returned by the server.");
      }

      setResetToken(data.resetToken);
      setStep(3);
      setSuccess("Email verified. You can now create a new password.");
    } catch (err) {
      setError(err.message || "OTP verification failed.");
    } finally {
      setLoading(false);
    }
  };

  /* ---------- Step 3: Reset password ---------- */

  const handleResetPassword = async (e) => {
    e.preventDefault();
    clearMessages();

    if (password.length < 6 || password.length > 128) {
      setError("Password must be between 6 and 128 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await resetPassword({
        resetToken,
        password,
        confirmPassword,
      });

      setSuccess("Your password has been reset successfully.");

      // Give the user a moment to read the success message.
      navigate("/", {
        replace: true,
        state: { passwordResetSuccess: true },
      });
    } catch (err) {
      setError(err.message || "Unable to reset password.");
    } finally {
      setLoading(false);
    }
  };

  /* ---------- Resend OTP ---------- */

  const handleResendOtp = async () => {
    clearMessages();

    try {
      setLoading(true);

      await forgotPassword(email.trim());

      setOtp("");
      setSuccess("If an account exists for this email, a new OTP has been sent.");
    } catch (err) {
      setError(err.message || "Unable to resend OTP.");
    } finally {
      setLoading(false);
    }
  };

  const goToStep = (nextStep) => {
    clearMessages();
    setStep(nextStep);
  };

  const stepDetails = {
    1: {
      heading: "Forgot your password?",
      description:
        "No worries. Enter your registered email address and we'll help you get back in.",
    },
    2: {
      heading: "Verify your email",
      description:
        "Enter the 6-digit verification code sent to your email address.",
    },
    3: {
      heading: "Create new password",
      description:
        "Choose a strong password to secure your InvoiceFlow account.",
    },
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F7F6FB] lg:grid lg:grid-cols-2">
        {/* ---------- Left panel: desktop ---------- */}

        <aside className="relative hidden overflow-hidden bg-[#2F1B5E] p-8 text-white sm:p-10 lg:flex lg:flex-col lg:justify-between lg:p-12">
          <div className="pointer-events-none absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-teal-400/20 blur-3xl" />

          <Link
            to="/"
            className="relative text-2xl font-bold tracking-tight"
          >
            InvoiceFlow
          </Link>

          <div className="relative my-12">
            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="max-w-md text-3xl font-bold leading-tight tracking-tight xl:text-4xl"
            >
              A fresh start is just a few steps away.
            </motion.h2>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="mt-4 max-w-sm text-base leading-7 text-violet-200"
            >
              Secure your account and get back to managing your
              clients, invoices and payments with confidence.
            </motion.p>

            <div className="mt-10 flex justify-center xl:justify-start">
              <InvoicePreview />
            </div>
          </div>

          <p className="relative text-xs text-violet-300">
            © 2026 InvoiceFlow. All rights reserved.
          </p>
        </aside>

        {/* ---------- Right panel: form ---------- */}

        <main className="flex min-h-screen items-center justify-center px-4 py-8 sm:px-8 sm:py-12 lg:min-h-0">
          <div className="w-full max-w-md">
            {/* Mobile / tablet branding */}

            <div className="mb-7 text-center lg:hidden">
              <Link
                to="/"
                className="inline-block text-3xl font-bold tracking-tight text-violet-700"
              >
                InvoiceFlow
              </Link>

              <p className="mt-2 text-sm text-[#6B6785]">
                Simple invoicing for your business
              </p>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="rounded-2xl border border-[#E8E6F2] bg-white p-5 shadow-[0_1px_2px_rgba(43,38,64,0.04),0_16px_40px_-16px_rgba(91,33,182,0.18)] sm:p-8"
            >
              {/* Progress indicator */}

              <div className="mb-7 flex items-center gap-2">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${step >= item
                        ? "bg-violet-600"
                        : "bg-[#E8E6F2]"
                      }`}
                  />
                ))}
              </div>

              <div className="mb-6">
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-violet-600">
                  Step {step} of 3
                </p>

                <h1 className="text-2xl font-bold tracking-tight text-[#2B2640] sm:text-3xl">
                  {stepDetails[step].heading}
                </h1>

                <p className="mt-2 text-sm leading-6 text-[#6B6785]">
                  {stepDetails[step].description}
                </p>
              </div>

              {/* Error and success messages */}

              <AnimatePresence initial={false}>
                {error && (
                  <motion.div
                    key="error"
                    role="alert"
                    initial={{
                      opacity: 0,
                      height: 0,
                      marginBottom: 0,
                    }}
                    animate={{
                      opacity: 1,
                      height: "auto",
                      marginBottom: 20,
                    }}
                    exit={{
                      opacity: 0,
                      height: 0,
                      marginBottom: 0,
                    }}
                    className="overflow-hidden"
                  >
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3">
                      <p className="text-sm leading-5 text-rose-700">
                        {error}
                      </p>
                    </div>
                  </motion.div>
                )}

                {success && (
                  <motion.div
                    key="success"
                    role="status"
                    initial={{
                      opacity: 0,
                      height: 0,
                      marginBottom: 0,
                    }}
                    animate={{
                      opacity: 1,
                      height: "auto",
                      marginBottom: 20,
                    }}
                    exit={{
                      opacity: 0,
                      height: 0,
                      marginBottom: 0,
                    }}
                    className="overflow-hidden"
                  >
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                      <p className="text-sm leading-5 text-emerald-700">
                        {success}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* ---------- Step 1 form ---------- */}

              {step === 1 && (
                <motion.form
                  key="email-form"
                  onSubmit={handleSendOtp}
                  variants={formVariants}
                  initial="hidden"
                  animate="show"
                  className="space-y-5"
                >
                  <motion.div variants={fieldVariants}>
                    <label
                      htmlFor="email"
                      className={labelClass}
                    >
                      Email Address
                    </label>

                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      autoComplete="email"
                      required
                      maxLength={254}
                      className={inputClass}
                    />
                  </motion.div>

                  <motion.div variants={fieldVariants}>
                    <motion.button
                      type="submit"
                      disabled={loading}
                      whileHover={loading ? undefined : { y: -1 }}
                      whileTap={loading ? undefined : { scale: 0.98 }}
                      className={primaryButtonClass}
                    >
                      {loading && <Spinner />}
                      {loading ? "Sending OTP..." : "Send verification code"}
                    </motion.button>
                  </motion.div>
                </motion.form>
              )}

              {/* ---------- Step 2 form ---------- */}

              {step === 2 && (
                <motion.form
                  key="otp-form"
                  onSubmit={handleVerifyOtp}
                  variants={formVariants}
                  initial="hidden"
                  animate="show"
                  className="space-y-5"
                >
                  <motion.div variants={fieldVariants}>
                    <label
                      htmlFor="otp"
                      className={labelClass}
                    >
                      Verification Code
                    </label>

                    <input
                      id="otp"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      pattern="[0-9]{6}"
                      maxLength={6}
                      value={otp}
                      onChange={(e) =>
                        setOtp(
                          e.target.value.replace(/\D/g, "").slice(0, 6)
                        )
                      }
                      placeholder="Enter 6-digit OTP"
                      required
                      className={`${inputClass} text-center text-lg font-semibold tracking-[0.45em]`}
                    />

                    <p className="mt-2 break-all text-xs leading-5 text-[#6B6785]">
                      Code requested for{" "}
                      <span className="font-medium text-[#2B2640]">
                        {email}
                      </span>
                    </p>
                  </motion.div>

                  <motion.div variants={fieldVariants}>
                    <motion.button
                      type="submit"
                      disabled={loading || otp.length !== 6}
                      whileHover={loading ? undefined : { y: -1 }}
                      whileTap={loading ? undefined : { scale: 0.98 }}
                      className={primaryButtonClass}
                    >
                      {loading && <Spinner />}
                      {loading ? "Verifying..." : "Verify OTP"}
                    </motion.button>
                  </motion.div>

                  <div className="flex flex-col items-center justify-center gap-3 text-sm sm:flex-row sm:gap-4">
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={loading}
                      className="font-medium text-violet-700 hover:text-violet-800 hover:underline disabled:opacity-50"
                    >
                      Resend OTP
                    </button>

                    <span className="hidden text-[#D5D1E2] sm:inline">
                      |
                    </span>

                    <button
                      type="button"
                      onClick={() => goToStep(1)}
                      disabled={loading}
                      className="font-medium text-[#6B6785] hover:text-violet-700 disabled:opacity-50"
                    >
                      Change email
                    </button>
                  </div>
                </motion.form>
              )}

              {/* ---------- Step 3 form ---------- */}

              {step === 3 && (
                <motion.form
                  key="password-form"
                  onSubmit={handleResetPassword}
                  variants={formVariants}
                  initial="hidden"
                  animate="show"
                  className="space-y-5"
                >
                  <motion.div variants={fieldVariants}>
                    <label
                      htmlFor="password"
                      className={labelClass}
                    >
                      New Password
                    </label>

                    <input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create a new password"
                      autoComplete="new-password"
                      minLength={6}
                      maxLength={128}
                      required
                      className={inputClass}
                    />

                    <p className="mt-2 text-xs text-[#6B6785]">
                      Use at least 6 characters.
                    </p>
                  </motion.div>

                  <motion.div variants={fieldVariants}>
                    <label
                      htmlFor="confirmPassword"
                      className={labelClass}
                    >
                      Confirm New Password
                    </label>

                    <input
                      id="confirmPassword"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) =>
                        setConfirmPassword(e.target.value)
                      }
                      placeholder="Enter your password again"
                      autoComplete="new-password"
                      minLength={6}
                      maxLength={128}
                      required
                      className={inputClass}
                    />
                  </motion.div>

                  <motion.div variants={fieldVariants}>
                    <motion.button
                      type="submit"
                      disabled={loading}
                      whileHover={loading ? undefined : { y: -1 }}
                      whileTap={loading ? undefined : { scale: 0.98 }}
                      className={primaryButtonClass}
                    >
                      {loading && <Spinner />}
                      {loading ? "Updating password..." : "Reset password"}
                    </motion.button>
                  </motion.div>
                </motion.form>
              )}

              {/* Back to login */}

              <div className="mt-6 border-t border-[#E8E6F2] pt-6 text-center">
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-violet-700 transition-colors hover:text-violet-800 hover:underline"
                >
                  <span aria-hidden="true">←</span>
                  Back to sign in
                </Link>
              </div>
            </motion.div>

            <p className="mt-6 text-center text-xs text-[#6B6785] lg:hidden">
              © 2026 InvoiceFlow. All rights reserved.
            </p>
          </div>
        </main>
      </div>
    </MotionConfig>
  );
};

export default ForgotPassword;
