class CreateScrapingRequests < ActiveRecord::Migration[8.1]
  def change
    create_table :scraping_requests do |t|
      t.string :url, null: false
      t.string :status, null: false, default: "pending"
      t.string :title
      t.text :description
      t.integer :links_count
      t.text :error_message
      t.datetime :started_at
      t.datetime :finished_at
      t.string :user_email, null: false

      t.timestamps
    end

    add_index :scraping_requests, :status
    add_index :scraping_requests, :created_at
  end
end
