const { pool } = require("../db");
const { fail, validNum } = require("../utils/validation");
const { toPublic } = require("../utils/receipt");

const purchase = async(req,res,next)=>{
  const {receiptId,quantityTons}=req.body || {};
  if(!Number.isSafeInteger(receiptId) || receiptId<=0 || !validNum(quantityTons,0.01,5000000))
    return fail(res,400,"A valid receipt ID and quantity (maximum 2 decimal places) are required.");
  const client=await pool.connect();
  try {
    await client.query("BEGIN");
    const stock=await client.query("SELECT * FROM warehouse_receipts WHERE id=$1 FOR UPDATE",[receiptId]);
    if(!stock.rowCount) { await client.query("ROLLBACK"); return fail(res,404,"Receipt not found."); }
    const batch=stock.rows[0];
    if(batch.status!=="AVAILABLE" || Number(batch.available_tons)<quantityTons) {
      await client.query("ROLLBACK"); return fail(res,409,"Insufficient or unavailable stock.");
    }
    const sale=await client.query(
      "INSERT INTO grain_sales(receipt_id,buyer_id,quantity_bought_tons,total_price) VALUES($1,$2,$3,ROUND($3::numeric * $4::numeric,2)) RETURNING *",
      [receiptId,req.user.id,quantityTons,batch.price_per_ton]
    );
    const remaining=await client.query(
      "UPDATE warehouse_receipts SET available_tons=available_tons-$1::numeric,status=CASE WHEN available_tons-$1::numeric=0 THEN 'SOLD' ELSE 'AVAILABLE' END WHERE id=$2 RETURNING *",
      [quantityTons,receiptId]
    );
    await client.query("COMMIT");
    res.status(201).json({success:true,sale:{id:Number(sale.rows[0].id),totalPrice:Number(sale.rows[0].total_price),quantityTons},receipt:toPublic(remaining.rows[0])});
  } catch(err){await client.query("ROLLBACK");next(err);}
  finally{client.release();}
};

const history = async(req,res,next)=>{
  try {
    const r=await pool.query("SELECT s.*,r.receipt_code,r.commodity_name FROM grain_sales s JOIN warehouse_receipts r ON r.id=s.receipt_id WHERE s.buyer_id=$1 ORDER BY s.purchased_at DESC",[req.user.id]);
    res.json({success:true,sales:r.rows.map(row=>({id:Number(row.id),receiptId:Number(row.receipt_id),receiptCode:row.receipt_code,commodity:row.commodity_name,quantityTons:Number(row.quantity_bought_tons),totalPrice:Number(row.total_price),purchasedAt:row.purchased_at}))});
  } catch(err){next(err);}
};

module.exports = { purchase, history };
