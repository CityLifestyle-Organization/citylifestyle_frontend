import { Link } from "react-router-dom";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FaSearch, FaSort, FaSortUp, FaSortDown, FaTrash } from "react-icons/fa";

import CommonListLayout from "../Components/CommonListLayout";
import CommonPageHeader from "../Components/CommonPageHeader";
import CommonSearch from "../Components/CommonSearch";
import CommonSelect from "../Components/CommonSelect";
import CommonTable from "../Components/CommonTable";
import CommonPagination from "../Components/CommonPagination";
import DeleteUserModal from "../Components/DeleteUserModal";
import { ContactAvatar } from "../Components/ContactAvatar";

import {
  getSparkleInquiriesApi,
  updateSparkleStatusApi,
  deleteSparkleInquiryApi,
} from "../services/sparkleInquiryService";
import { formatDateTime } from "../utilits/dateFormat";
import { showError, showSuccess } from "../utilits/toast";
import { getErrorText } from "../utilits/apiError";
import { ALL_ROWS_OPTION } from "../utilits/rowsPerPage";

// Same look as the other list pages (Company Category styles).
import "../assets/CSS/CompanyCategory.css";
import "../assets/CSS/SparkleInquiry.css";

const ROWS_PER_PAGE_OPTIONS = [5, 10, 20, 50, 100].map((n) => ({ value: n, label: String(n) }));
ROWS_PER_PAGE_OPTIONS.push(ALL_ROWS_OPTION);

const STATUS_OPTIONS = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "closed", label: "Closed" },
];
const STAT_CARDS = [
  { value: "", label: "All Inquiries", color: "#1b2a4e" },
  { value: "new", label: "New", color: "#3b82c4" },
  { value: "contacted", label: "Contacted", color: "#e0a00f" },
  { value: "closed", label: "Closed", color: "#2f9e57" },
];

const SORTABLE_COLUMNS = ["fullName", "whatsappNumber", "area", "status", "createdAt"];

// Admin panel -> "Sparkle Inquire": everything submitted from /city-sparkle.
export default function SparkleInquiry() {
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [statusCounts, setStatusCounts] = useState({ new: 0, contacted: 0, closed: 0 });
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [refreshKey, setRefreshKey] = useState(0);
  const [deleteRow, setDeleteRow] = useState(null);

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  // Debounce the search box.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchTerm);
      setCurrentPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    getSparkleInquiriesApi({
      page: currentPage,
      limit: rowsPerPage,
      search,
      sortBy,
      sortOrder,
      ...(statusFilter ? { status: statusFilter } : {}),
    })
      .then((res) => {
        if (cancelled) return;
        setRows(res?.data || []);
        setTotal(res?.pagination?.total || 0);
        setTotalPages(res?.pagination?.totalPages || 1);
        setStatusCounts(res?.statusCounts || { new: 0, contacted: 0, closed: 0 });
        setListError(false);
      })
      .catch(() => {
        if (!cancelled) setListError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [currentPage, rowsPerPage, search, sortBy, sortOrder, statusFilter, refreshKey]);

  const handleSort = useCallback((field) => {
    setSortBy((prevField) => {
      if (prevField === field) {
        setSortOrder((prevOrder) => (prevOrder === "asc" ? "desc" : "asc"));
        return prevField;
      }
      setSortOrder("asc");
      return field;
    });
    setCurrentPage(1);
  }, []);

  const handleStatusChange = useCallback(
    async (row, status) => {
      try {
        await updateSparkleStatusApi(row._id, status);
        showSuccess("Status updated.");
        refresh();
      } catch (err) {
        showError(getErrorText(err, "Unable to update the status."));
      }
    },
    [refresh]
  );

  const handleDeleteConfirm = async () => {
    try {
      await deleteSparkleInquiryApi(deleteRow._id);
      showSuccess("Inquiry deleted.");
      setDeleteRow(null);
      if (rows.length === 1 && currentPage > 1) setCurrentPage((p) => p - 1);
      else refresh();
    } catch (err) {
      showError(getErrorText(err, "Unable to delete the inquiry."));
    }
  };

  const renderSortableHeader = useCallback(
    (label, field) => (
      <span
        className="companyCategoryPage__sortHeader"
        role="button"
        tabIndex={0}
        aria-label={`Sort by ${label}`}
        onClick={() => handleSort(field)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleSort(field);
          }
        }}
      >
        <span
          className={`companyCategoryPage__sortIcon ${
            sortBy === field ? "companyCategoryPage__sortIconActive" : ""
          }`}
        >
          {sortBy === field ? sortOrder === "asc" ? <FaSortUp /> : <FaSortDown /> : <FaSort />}
        </span>
        {label}
      </span>
    ),
    [sortBy, sortOrder, handleSort]
  );

  const columns = useMemo(() => {
    const col = (key, label, extra = {}) => {
      const isSortable = SORTABLE_COLUMNS.includes(key);
      return {
        key,
        label: isSortable ? renderSortableHeader(label, key) : label,
        ...(isSortable ? { sortable: false } : {}),
        ...extra,
      };
    };

    return [
      col("fullName", "Name", {
        render: (row) => (
          <span className="sparkleInq__person">
            <ContactAvatar src={row.profileImage} name={row.fullName} size={38} />
            <span>
              {row.fullName}
              {row.email && <span className="sparkleInq__sub">{row.email}</span>}
            </span>
          </span>
        ),
      }),
      col("whatsappNumber", "WhatsApp", { render: (row) => row.whatsappNumber || "-" }),
      col("companyName", "Company", {
        sortable: false,
        render: (row) =>
          row.companyName || row.designation ? (
            <span>
              {row.companyName || "-"}
              {row.designation && <span className="sparkleInq__sub">{row.designation}</span>}
            </span>
          ) : (
            <span className="sparkleInq__muted">-</span>
          ),
      }),
      col("companyCategoryName", "Category", {
        sortable: false,
        render: (row) => row.companyCategoryName || "-",
      }),
      col("area", "Area", { render: (row) => row.area || "-" }),
      col("references", "Reference", {
        sortable: false,
        render: (row) => (row.references?.length ? row.references.join(", ") : "-"),
      }),
      col("status", "Status", {
        render: (row) => (
          <select
            className={`sparkleInq__status sparkleInq__status--${row.status || "new"}`}
            value={row.status || "new"}
            onChange={(e) => handleStatusChange(row, e.target.value)}
            aria-label={`Status of ${row.fullName}`}
          >
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        ),
      }),
      col("createdAt", "Submitted", { render: (row) => formatDateTime(row.createdAt) }),
      {
        key: "actions",
        label: "Action",
        sortable: false,
        render: (row) => (
          <button
            type="button"
            title="Delete"
            aria-label={`Delete ${row.fullName}`}
            onClick={() => setDeleteRow(row)}
            className="sparkleInq__deleteBtn"
          >
            <FaTrash />
          </button>
        ),
      },
    ];
  }, [renderSortableHeader, handleStatusChange]);

  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = Math.min(startIndex + rows.length, total);

  return (
    <CommonListLayout
      pageClassName="companyCategoryPage__page"
      mainAreaClassName="companyCategoryPage__mainArea"
      contentClassName="companyCategoryPage__content"
      headerTitle="Sparkle Inquire"
      outsideMainArea={
        deleteRow && (
          <DeleteUserModal
            userName={deleteRow.fullName}
            entityLabel="inquiry"
            onClose={() => setDeleteRow(null)}
            onDelete={handleDeleteConfirm}
          />
        )
      }
    >
      <CommonPageHeader
        containerClassName="companyCategoryPage__topRow"
        title="Sparkle Inquire"
        titleClassName="companyCategoryPage__pageTitle"
        titleStyle={{ textAlign: "start", display: "block" }}
        breadcrumb={
          <div className="companyCategoryPage__breadcrumb">
            <Link to="/dashboard" className="appBreadcrumbLink">Dashboard</Link>
            <span>-</span>
            <span className="companyCategoryPage__breadcrumbActive">Sparkle Inquire</span>
          </div>
        }
      />

      <div className="sparkleInq__stats">
        {STAT_CARDS.map((card) => {
          const count =
            card.value === ""
              ? statusCounts.new + statusCounts.contacted + statusCounts.closed
              : statusCounts[card.value];
          return (
            <button
              key={card.value || "all"}
              type="button"
              className={`sparkleInq__stat${
                statusFilter === card.value ? " sparkleInq__stat--active" : ""
              }`}
              style={{ "--sparkle-color": card.color }}
              onClick={() => {
                setStatusFilter(card.value);
                setCurrentPage(1);
              }}
            >
              <span className="sparkleInq__statLabel">
                <span className="sparkleInq__dot" />
                {card.label}
              </span>
              <span className="sparkleInq__statValue">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="companyCategoryPage__tableCard appCard">
        <div className="companyCategoryPage__tableControls">
          <CommonSelect
            className="companyCategoryPage__rowsSelect"
            value={rowsPerPage}
            onChange={(e) => {
              setRowsPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
            options={ROWS_PER_PAGE_OPTIONS}
          />

          <CommonSearch
            containerClassName="companyCategoryPage__searchBox"
            inputClassName="companyCategoryPage__searchInput"
            icon={<FaSearch />}
            type="text"
            placeholder="Search name, number, company..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.preventDefault();
            }}
          />
        </div>

        <div className="sparkleInq__tableWrapper">
          <CommonTable
            columns={columns}
            data={rows}
            rowKey="_id"
            loading={loading && rows.length === 0}
            loadingMessage="Loading inquiries..."
            error={listError}
            errorMessage="Failed to load inquiries."
            emptyMessage={
              search || statusFilter
                ? "No inquiries found for the selected filters."
                : "No inquiries yet. Entries submitted from /city-sparkle appear here."
            }
            tableClassName="companyCategoryPage__table"
            thContentClassName="companyCategoryPage__thContent"
            sortIconClassName="companyCategoryPage__sortIcon"
          />
        </div>

        <CommonPagination
          currentPage={currentPage}
          totalPages={totalPages}
          rangeStart={total === 0 ? 0 : startIndex + 1}
          rangeEnd={endIndex}
          totalItems={total}
          showControls={total > rowsPerPage}
          onPageSelect={(page) => setCurrentPage(page)}
          onPrevious={() => currentPage > 1 && setCurrentPage(currentPage - 1)}
          onNext={() => currentPage < totalPages && setCurrentPage(currentPage + 1)}
          prevDisabled={currentPage === 1}
          nextDisabled={currentPage === totalPages}
        />
      </div>
    </CommonListLayout>
  );
}
