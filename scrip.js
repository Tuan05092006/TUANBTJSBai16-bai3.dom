let products = [];
		let editingId = null;

		const form = document.getElementById('product-form');
		const nameInput = document.getElementById('name');
		const priceInput = document.getElementById('price');
		const addBtn = document.getElementById('add-btn');
		const cancelEditBtn = document.getElementById('cancel-edit-btn');
		const productList = document.getElementById('product-list');

		// Format số thành định dạng tiền VND
		function formatPrice(value) {
			if (value == null || value === '') return '';
			return Number(value).toLocaleString('vi-VN');
		}

		// Tạo ID tiếp theo
		function nextId() {
			return products.length ? Math.max(...products.map(p => p.id)) + 1 : 1;
		}

		// Render toàn bộ bảng từ mảng products
		function render() {
			productList.innerHTML = '';
			products.forEach(p => {
				const tr = document.createElement('tr');
				tr.dataset.id = p.id;
				tr.innerHTML = `
					<td class="px-4 py-3 align-top">${p.id}</td>
					<td class="px-4 py-3 align-top name-cell">${escapeHtml(p.name)}</td>
					<td class="px-4 py-3 align-top price-cell">${formatPrice(p.price)}</td>
					<td class="px-4 py-3 align-top">
						<button class="edit-btn bg-yellow-400 text-white px-3 py-1 rounded mr-2">Sửa</button>
						<button class="delete-btn bg-red-500 text-white px-3 py-1 rounded">Xóa</button>
					</td>
				`;
				productList.appendChild(tr);
			});
		}

		// Thêm sản phẩm mới (hoặc cập nhật khi đang edit)
		function addProduct(e) {
			e.preventDefault();
			const name = nameInput.value.trim();
			const price = priceInput.value.trim();

			if (!name) { alert('Vui lòng nhập tên sản phẩm.'); nameInput.focus(); return; }
			if (!price || Number(price) <= 0) { alert('Vui lòng nhập giá hợp lệ.'); priceInput.focus(); return; }

			if (editingId !== null) {
				// cập nhật sản phẩm tồn tại
				const idx = products.findIndex(p => p.id === editingId);
				if (idx !== -1) {
					products[idx].name = name;
					products[idx].price = Number(price);
				}
				stopEditing();
			} else {
				// thêm mới
				const p = { id: nextId(), name, price: Number(price) };
				products.push(p);
			}
			form.reset();
			render();
		}

		// Bắt đầu chỉnh sửa 1 hàng: dùng closest để lấy tr chứa nút
		function startEditRow(button) {
			const tr = button.closest('tr');
			if (!tr) return;
			const id = Number(tr.dataset.id);
			const product = products.find(p => p.id === id);
			if (!product) return;

			editingId = id;
			nameInput.value = product.name;
			priceInput.value = product.price;
			addBtn.textContent = 'Cập nhật';
			cancelEditBtn.classList.remove('hidden');
			nameInput.focus();
		}

		// Dừng chế độ chỉnh sửa
		function stopEditing() {
			editingId = null;
			addBtn.textContent = 'Thêm Sản phẩm';
			cancelEditBtn.classList.add('hidden');
			form.reset();
		}

		// Xóa sản phẩm: dùng closest để lấy tr
		function deleteProduct(button) {
			const tr = button.closest('tr');
			if (!tr) return;
			const id = Number(tr.dataset.id);
			if (!confirm('Bạn có chắc muốn xóa sản phẩm này?')) return;
			products = products.filter(p => p.id !== id);
			// nếu đang sửa item vừa bị xóa thì hủy chế độ edit
			if (editingId === id) stopEditing();
			render();
		}

		// Xử lý sự kiện click trên bảng (event delegation)
		productList.addEventListener('click', function (ev) {
			const target = ev.target;
			if (target.classList.contains('edit-btn')) {
				startEditRow(target);
			} else if (target.classList.contains('delete-btn')) {
				deleteProduct(target);
			}
		});

		// Hủy chỉnh sửa
		cancelEditBtn.addEventListener('click', function () {
			stopEditing();
		});

		// Gửi form (thêm hoặc cập nhật)
		form.addEventListener('submit', addProduct);

		// Escape HTML để an toàn khi render tên (đơn giản)
		function escapeHtml(unsafe) {
			return String(unsafe)
				.replace(/&/g, "&amp;")
				.replace(/</g, "&lt;")
				.replace(/>/g, "&gt;")
				.replace(/"/g, "&quot;")
				.replace(/'/g, "&#039;");
		}

		// Example data ban đầu (tuỳ chọn)
		products = [
			{ id: 1, name: 'Bàn phím cơ', price: 1200000 },
			{ id: 2, name: 'Máy tính bàn', price: 15000000 }
		];
		render();