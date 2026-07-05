# frozen_string_literal: true

if Gem.win_platform?
  require "solid_queue/supervisor/signals"

  SolidQueue::Supervisor::Signals.module_eval do
    private

    def register_signal_handlers
      SolidQueue::Supervisor::Signals::SIGNALS.each do |signal|
        trap(signal) do
          signal_queue << signal
          interrupt
        end
      rescue ArgumentError
        next
      end
    end

    def restore_default_signal_handlers
      SolidQueue::Supervisor::Signals::SIGNALS.each do |signal|
        trap(signal, :DEFAULT)
      rescue ArgumentError
        next
      end
    end
  end
end
