// Original educational component, not vendor code. See LICENSE.
package study.independent

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

@Composable
fun StudyCard(
    title: String,
    summary: String,
    time: String,
    onClick: () -> Unit,
    searchResult: Boolean = false,
    modifier: Modifier = Modifier
) {
    // Circle-arc approximation; not the manufacturer's smooth-corner algorithm.
    val shape = RoundedCornerShape(20.dp)
    Column(
        modifier.fillMaxWidth().heightIn(min = 48.dp)
            .clip(shape).background(MaterialTheme.colorScheme.surface)
            .clickable(onClickLabel = "编辑笔记", onClick = onClick)
            .padding(horizontal = if (searchResult) 14.dp else 16.dp, vertical = 14.dp)
    ) {
        Text(title, fontSize = 16.sp, fontWeight = FontWeight.SemiBold,
            fontFamily = FontFamily.SansSerif, maxLines = 2,
            overflow = TextOverflow.Ellipsis, color = MaterialTheme.colorScheme.onSurface)
        Spacer(Modifier.height(4.dp))
        Text(summary, fontSize = if (searchResult) 12.sp else 13.sp,
            // Chosen line heights; Android TextView's multiplier is not equivalent.
            lineHeight = if (searchResult) 16.sp else 18.sp,
            fontFamily = FontFamily.SansSerif, maxLines = 3,
            overflow = TextOverflow.Ellipsis, color = MaterialTheme.colorScheme.onSurfaceVariant)
        Spacer(Modifier.height(if (searchResult) 4.dp else 8.dp))
        Text(time, fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}
